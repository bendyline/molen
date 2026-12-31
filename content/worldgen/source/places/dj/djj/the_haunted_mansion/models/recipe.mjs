// The Haunted Mansion: The Haunted Mansion at the Magic Kingdom in Florida: a brick manor in the Gothic style of the Hudson valley, with stone-coped gables, a slim octagonal tower with an open lantern and a glass conservatory, in front of the plain show building that holds the ride. The white mansion with columns is its sister in California.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_haunted_mansion',
  title: 'The Haunted Mansion',
  anchor: [-81.58293188,28.42084287],
  heading: -83.911,
  description: 'The Haunted Mansion at the Magic Kingdom in Florida: a brick manor in the Gothic style of the Hudson valley, with stone-coped gables, a slim octagonal tower with an open lantern and a glass conservatory, in front of the plain show building that holds the ride. The white mansion with columns is its sister in California.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-23.59,-19.26],[-37.33,-19.37],[-41.51,-23.94],[-50.37,-22.74],[-50.63,-15.32],[-51.82,-14.13],[-52.22,-10.39],[-50.51,-9.25],[-51.17,-3.11],[-48.6,-1.27],[-42.54,-1.39],[-38.64,-4.45],[-24.09,-4.15],[-24.93,30],[51.17,30.34],[52.18,-4.63],[33.01,-16.05],[10.19,-17.05],[-9.09,-29.51]]
    }
  ],
  parts: [
    { ring: [[-24.93,30],[51.17,30.34],[52.18,-4.63],[33.01,-16.05],[10.19,-17.05],[-9.09,-29.51],[-23.59,-19.26]] }
  ]
};

const design = {
  front: 3,
  deg: 0,
  tone: {
    wall: '94563a',
    wall2: 'b39a78',
    trim: 'c0a887',
    roof: '4f545a',
    roof2: '4f6a6c',
    base: 'a9906f',
    glass: '2f373b',
    door: '3a2a20',
    metal: '4a6062'
  },
  mat: {
    wall: 'brick',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'slate',
    roof2: 'metal_painted',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: 'part:0',
      h: 8,
      floors: 1,
      face: 'blank',
      color: '8b9180',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, color: '8f8f86' }
    },
    { of: 'plan', y: 0.01, h: 1, hidden: true },
    {
      of: { ring: [[-41.5,-19.5],[-23.8,-19.2],[-24,-4.2],[-41,-4.4]] },
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, color: '6c6a66' }
    },
    {
      of: { rect: [-44,-12.6,10.6,19.6,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'gothic', bay: 2.6, w: 0.95, h: 0.52, lights: [2,3], trim: 'c0a887' },
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 42, maxGable: 16, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-46.6,-19.6,8.4,5,0] },
      h: 6.8,
      floors: 2,
      face: { style: 'gothic', bay: 2.6, w: 0.95, h: 0.52, lights: [2,3], trim: 'c0a887' },
      base: { h: 1, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 47, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-46.9,-15.4,7.6,3.2,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'gothic', bay: 3, w: 0.95, h: 0.52, lights: [2,3], trim: 'c0a887' },
      base: { h: 1, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 50, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-46.7,-10.6,7.4,3,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'gothic', bay: 3, w: 0.95, h: 0.52, lights: [2,3], trim: 'c0a887' },
      base: { h: 1, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 50, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-46,-6,9.6,6.2,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'gothic', bay: 2.6, w: 0.95, h: 0.52, lights: [2,3], trim: 'c0a887' },
      base: { h: 1, out: 0.15 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 49, over: 0.1, verge: 'coped' }
    },
    {
      of: { circle: [-50.6,-13,1.75,8,22.5] },
      h: 9.8,
      floors: [4,3,2.8],
      face: { style: 'gothic', n: 1, w: 0.5, h: 0.42, edge: 0.1, lights: [1,2] },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-50.6,-13,1.5,8,22.5] },
      y: 9.8,
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', n: 1, w: 0.66, h: 0.78, edge: 0.05, lights: [1,1], glass: '2a2e30' },
      base: false,
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'dome', rise: 1.35, color: '7f8078', finial: 'vane', finialH: 2 }
    },
    {
      of: { circle: [-51.6,-5.2,2.9,8,22.5] },
      h: 3.1,
      floors: 1,
      slot: 'glass',
      color: '3a4f54',
      face: 'blank',
      base: { h: 0.7, color: 'a9906f' },
      cornice: 'simple',
      roof: { type: 'cone', rise: 2.7, slot: 'roof2', color: '4c6a6e', ribs: true, finialH: 0.7 }
    },
    {
      of: { rect: [-54.6,-12.4,3.4,23,0] },
      h: 0.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceScale: 0.5,
      roof: { type: 'flat', slot: 'base' }
    }
  ],
  parts: [
    {
      t: 'rods',
      slot: 'roof2',
      color: '6f9698',
      near: 1,
      lines: [
        [[-48.89303296974193,0.7,-4.078737543170287],[-48.89303296974193,3.05,-4.078737543170287],0.07],
        [[-49.42160116088472,0.7,-3.5501693520275013],[-49.42160116088472,3.05,-3.5501693520275013],0.035],
        [[-49.9501693520275,0.7,-3.0216011608847158],[-49.9501693520275,3.05,-3.0216011608847158],0.035],
        [[-50.47873754317029,0.7,-2.49303296974193],[-50.47873754317029,3.05,-2.49303296974193],0.07],
        [[-51.22624584772343,0.7,-2.49303296974193],[-51.22624584772343,3.05,-2.49303296974193],0.035],
        [[-51.97375415227657,0.7,-2.49303296974193],[-51.97375415227657,3.05,-2.49303296974193],0.035],
        [[-52.72126245682971,0.7,-2.49303296974193],[-52.72126245682971,3.05,-2.49303296974193],0.07],
        [[-53.2498306479725,0.7,-3.0216011608847153],[-53.2498306479725,3.05,-3.0216011608847153],0.035],
        [[-53.77839883911528,0.7,-3.550169352027501],[-53.77839883911528,3.05,-3.550169352027501],0.035],
        [[-54.30696703025807,0.7,-4.078737543170287],[-54.30696703025807,3.05,-4.078737543170287],0.07],
        [[-54.30696703025807,0.7,-4.8262458477234285],[-54.30696703025807,3.05,-4.8262458477234285],0.035],
        [[-54.30696703025807,0.7,-5.573754152276571],[-54.30696703025807,3.05,-5.573754152276571],0.035],
        [[-54.30696703025807,0.7,-6.321262456829713],[-54.30696703025807,3.05,-6.321262456829713],0.07],
        [[-53.77839883911528,0.7,-6.849830647972499],[-53.77839883911528,3.05,-6.849830647972499],0.035],
        [[-53.2498306479725,0.7,-7.378398839115285],[-53.2498306479725,3.05,-7.378398839115285],0.035],
        [[-52.72126245682971,0.7,-7.9069670302580715],[-52.72126245682971,3.05,-7.9069670302580715],0.07],
        [[-51.97375415227657,0.7,-7.906967030258071],[-51.97375415227657,3.05,-7.906967030258071],0.035],
        [[-51.22624584772343,0.7,-7.906967030258071],[-51.22624584772343,3.05,-7.906967030258071],0.035],
        [[-50.47873754317029,0.7,-7.90696703025807],[-50.47873754317029,3.05,-7.90696703025807],0.07],
        [[-49.9501693520275,0.7,-7.378398839115285],[-49.9501693520275,3.05,-7.378398839115285],0.035],
        [[-49.42160116088472,0.7,-6.849830647972499],[-49.42160116088472,3.05,-6.849830647972499],0.035],
        [[-48.89303296974193,0.7,-6.321262456829713],[-48.89303296974193,3.05,-6.321262456829713],0.07],
        [[-48.89303296974193,0.7,-5.573754152276571],[-48.89303296974193,3.05,-5.573754152276571],0.035],
        [[-48.89303296974193,0.7,-4.826245847723429],[-48.89303296974193,3.05,-4.826245847723429],0.035],
        [[-48.89303296974193,1.9,-4.078737543170287],[-50.47873754317029,1.9,-2.49303296974193],0.035],
        [[-50.47873754317029,1.9,-2.49303296974193],[-52.72126245682971,1.9,-2.49303296974193],0.035],
        [[-52.72126245682971,1.9,-2.49303296974193],[-54.30696703025807,1.9,-4.078737543170287],0.035],
        [[-54.30696703025807,1.9,-4.078737543170287],[-54.30696703025807,1.9,-6.321262456829713],0.035],
        [[-54.30696703025807,1.9,-6.321262456829713],[-52.72126245682971,1.9,-7.9069670302580715],0.035],
        [[-52.72126245682971,1.9,-7.9069670302580715],[-50.47873754317029,1.9,-7.90696703025807],0.035],
        [[-50.47873754317029,1.9,-7.90696703025807],[-48.89303296974193,1.9,-6.321262456829713],0.035],
        [[-48.89303296974193,1.9,-6.321262456829713],[-48.89303296974193,1.9,-4.078737543170287],0.035],
        [[-48.89303296974193,2.6,-4.078737543170287],[-50.47873754317029,2.6,-2.49303296974193],0.035],
        [[-50.47873754317029,2.6,-2.49303296974193],[-52.72126245682971,2.6,-2.49303296974193],0.035],
        [[-52.72126245682971,2.6,-2.49303296974193],[-54.30696703025807,2.6,-4.078737543170287],0.035],
        [[-54.30696703025807,2.6,-4.078737543170287],[-54.30696703025807,2.6,-6.321262456829713],0.035],
        [[-54.30696703025807,2.6,-6.321262456829713],[-52.72126245682971,2.6,-7.9069670302580715],0.035],
        [[-52.72126245682971,2.6,-7.9069670302580715],[-50.47873754317029,2.6,-7.90696703025807],0.035],
        [[-50.47873754317029,2.6,-7.90696703025807],[-48.89303296974193,2.6,-6.321262456829713],0.035],
        [[-48.89303296974193,2.6,-6.321262456829713],[-48.89303296974193,2.6,-4.078737543170287],0.035]
      ]
    },
    { t: 'balustrade', mass: 11, edges: [0,2,3], y: 0.9, h: 0.9, near: 1 },
    { t: 'portal', mass: 3, edge: 3, u: 0.5, w: 3.4, d: 2.2, h: 4, near: 1 },
    { t: 'chimneys', from: 7, pots: 2, color: 'b39a78', at: [[-46.6,-6.6,14.6,1.7,0.8,90]] },
    { t: 'chimneys', from: 6, pots: 3, at: [[-42.6,-20.6,13,0.9,1.9],[-40,-8,12.6,0.9,1.9]] },
    { t: 'boxes', deg: 0, slot: 'wall2', near: 1, at: [[-50.9,0,-22.1,0.62,7.4,0.62]] },
    { t: 'turned', at: [-50.9,-22.1], n: 4, slot: 'trim', near: 1, layers: [[7.4,0.5],[7.7,0.5],[8.9,0.04]] },
    { t: 'boxes', deg: 0, slot: 'wall2', near: 1, at: [[-50.9,0,-17.1,0.62,7.4,0.62]] },
    { t: 'turned', at: [-50.9,-17.1], n: 4, slot: 'trim', near: 1, layers: [[7.4,0.5],[7.7,0.5],[8.9,0.04]] },
    { t: 'boxes', deg: 0, slot: 'wall2', near: 1, at: [[-50.6,0,-9.1,0.62,7.4,0.62]] },
    { t: 'turned', at: [-50.6,-9.1], n: 4, slot: 'trim', near: 1, layers: [[7.4,0.5],[7.7,0.5],[8.9,0.04]] },
    { t: 'boxes', deg: 0, slot: 'wall2', near: 1, at: [[-50.9,0,-2.9,0.62,7.4,0.62]] },
    { t: 'turned', at: [-50.9,-2.9], n: 4, slot: 'trim', near: 1, layers: [[7.4,0.5],[7.7,0.5],[8.9,0.04]] },
    { t: 'boxes', deg: 0, slot: 'wall2', near: 1, at: [[-50.9,0,-9.05,0.62,7.4,0.62]] },
    { t: 'turned', at: [-50.9,-9.05], n: 4, slot: 'trim', near: 1, layers: [[7.4,0.5],[7.7,0.5],[8.9,0.04]] },
    { t: 'window', mass: 7, edge: 3, y: 7.4, w: 1.2, h: 2, head: 'pointed', lights: [2,2] },
    { t: 'window', mass: 4, edge: 3, y: 6.3, w: 1, h: 1.6, head: 'pointed', lights: [2,2] }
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
