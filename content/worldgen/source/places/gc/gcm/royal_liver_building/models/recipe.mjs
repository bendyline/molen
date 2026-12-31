// Royal Liver Building: Liverpool’s Royal Liver Building: a great gray-buff granite block of many window bays with domed corner turrets, and two tall clock towers in diminishing open stages, each dome carrying a green copper Liver Bird with raised wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_liver_building',
  title: 'Royal Liver Building',
  anchor: [-2.99584754,53.40584001],
  heading: -30.579,
  description: 'Liverpool’s Royal Liver Building: a great gray-buff granite block of many window bays with domed corner turrets, and two tall clock towers in diminishing open stages, each dome carrying a green copper Liver Bird with raised wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'aa9f89', trim: 'c2b9a3', roof: '77746a', base: '948a76', glass: '39424a', door: '3a342a' },
  mat: { wall: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0,0,92,56,0] },
      h: 9.5,
      floors: [5,4.5],
      slot: 'base',
      face: { style: 'arched', bay: 5, w: 3, h: 0.72, surround: 'arch', trim: 'c2b9a3', frame: '3d3d38' },
      base: { h: 1, out: 0.25 },
      courses: [],
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,92,56,0] },
      grow: -0.15,
      y: 9.5,
      h: 30.5,
      floors: 8,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.5,
        h: 0.66,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c2b9a3',
        frame: '43453f',
        head: 'flat'
      },
      base: false,
      courses: [1,6],
      pilasters: { bay: 6.8, w: 0.8, d: 0.35, y: 3.8, caps: true },
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,92,56,0] },
      grow: -0.6,
      y: 40,
      h: 11.5,
      floors: 3,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.9,
        h: 0.74,
        lights: [2,2],
        surround: 'arch',
        sill: true,
        trim: 'c2b9a3',
        frame: '43453f',
        head: 'round'
      },
      base: false,
      courses: [2],
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      near: 1,
      of: { rect: [0,8,16,16,0] },
      y: 51.5,
      h: 4.5,
      floors: 1,
      face: { bay: 3.2, w: 1.4, h: 0.55 },
      base: false,
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3, upper: 15, color: '8f9590' }
    },
    {
      near: 1,
      of: { circle: [-42.5,-22.5,4.1,8,22.5] },
      y: 51.5,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 1, w: 1.3, h: 0.62, edge: 0.2 },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'dome', rise: 4.3, over: 0.1, color: 'b9bcb6', finial: 'ball' }
    },
    {
      near: 1,
      of: { circle: [-42.5,22.5,4.1,8,22.5] },
      y: 51.5,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 1, w: 1.3, h: 0.62, edge: 0.2 },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'dome', rise: 4.3, over: 0.1, color: 'b9bcb6', finial: 'ball' }
    },
    {
      near: 1,
      of: { circle: [42.5,-22.5,4.1,8,22.5] },
      y: 51.5,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 1, w: 1.3, h: 0.62, edge: 0.2 },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'dome', rise: 4.3, over: 0.1, color: 'b9bcb6', finial: 'ball' }
    },
    {
      near: 1,
      of: { circle: [42.5,22.5,4.1,8,22.5] },
      y: 51.5,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3, n: 1, w: 1.3, h: 0.62, edge: 0.2 },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'dome', rise: 4.3, over: 0.1, color: 'b9bcb6', finial: 'ball' }
    },
    {
      of: { rect: [-36,0,19,19,0] },
      y: 51.5,
      h: 8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.5,
        h: 0.66,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c2b9a3',
        frame: '43453f',
        head: 'flat'
      },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-36,0,13.5,13.5,0] },
      y: 59.4,
      h: 11.4,
      floors: 1,
      face: 'blank',
      base: false,
      quoins: 'c2b9a3',
      cornice: 'classical',
      corniceScale: 1.8,
      corniceColor: 'c2b9a3',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [-36,0,5.4,8,22.5] },
      y: 70.8,
      h: 10,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.7, h: 0.8, edge: 0.2, glass: '26241f' },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { circle: [-36,0,3.7,8,22.5] },
      y: 80.8,
      h: 8,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.2, h: 0.76, edge: 0.2, glass: '26241f' },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'dome', rise: 4.2, over: 0.1, color: 'b9bcb6' }
    },
    {
      of: { rect: [36,-0.5,19,19,0] },
      y: 51.5,
      h: 8,
      floors: 2,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.5,
        h: 0.66,
        lights: [2,2],
        surround: 'none',
        sill: true,
        trim: 'c2b9a3',
        frame: '43453f',
        head: 'flat'
      },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [36,-0.5,13.5,13.5,0] },
      y: 59.4,
      h: 11.4,
      floors: 1,
      face: 'blank',
      base: false,
      quoins: 'c2b9a3',
      cornice: 'classical',
      corniceScale: 1.8,
      corniceColor: 'c2b9a3',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [36,-0.5,5.4,8,22.5] },
      y: 70.8,
      h: 10,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.7, h: 0.8, edge: 0.2, glass: '26241f' },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { circle: [36,-0.5,3.7,8,22.5] },
      y: 80.8,
      h: 8,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.2, h: 0.76, edge: 0.2, glass: '26241f' },
      base: false,
      cornice: 'classical',
      corniceColor: 'c2b9a3',
      roof: { type: 'dome', rise: 4.2, over: 0.1, color: 'b9bcb6' }
    }
  ],
  parts: [
    { t: 'clock', at: [-36,6.85], deg: 0, y: 65, r: 3.8 },
    { t: 'clock', at: [-42.85,0], deg: 90, y: 65, r: 3.8 },
    { t: 'clock', at: [-36,-6.85], deg: 180, y: 65, r: 3.8 },
    { t: 'clock', at: [-29.15,0], deg: -90, y: 65, r: 3.8 },
    { t: 'box', near: 1, at: [-36,92.6,0], size: [1.6,5,1.6], color: '6f9a84' },
    {
      t: 'turned',
      near: 2,
      at: [-41.2,-5.2],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-44,-8],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-41.2,5.2],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-44,8],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-30.8,-5.2],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-28,-8],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-30.8,5.2],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [-28,8],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'statue',
      near: 1,
      kind: 'eagle',
      at: [-36,0],
      y: 92.8,
      h: 5.5,
      deg: 90,
      pedestal: [1.4,0.9],
      stone: 'b9bcb6',
      color: '6f9a84'
    },
    { t: 'clock', at: [36,6.35], deg: 0, y: 65, r: 3.8 },
    { t: 'clock', at: [29.15,-0.5], deg: 90, y: 65, r: 3.8 },
    { t: 'clock', at: [36,-7.35], deg: 180, y: 65, r: 3.8 },
    { t: 'clock', at: [42.85,-0.5], deg: -90, y: 65, r: 3.8 },
    { t: 'box', near: 1, at: [36,92.6,-0.5], size: [1.6,5,1.6], color: '6f9a84' },
    {
      t: 'turned',
      near: 2,
      at: [30.8,-5.7],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [28,-8.5],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [30.8,4.7],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [28,7.5],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [41.2,-5.7],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [44,-8.5],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [41.2,4.7],
      layers: [[70.6,1.5],[76,1.4],[76.1,1.8],[76.6,1.8],[77.4,1.3],[78.6,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'turned',
      near: 2,
      at: [44,7.5],
      layers: [[59,1.6],[63.5,1.5],[63.6,1.9],[64.2,1.9],[65.2,1.3],[66.4,0.2]],
      color: 'c2b9a3'
    },
    {
      t: 'statue',
      near: 1,
      kind: 'eagle',
      at: [36,-0.5],
      y: 92.8,
      h: 5.5,
      deg: -90,
      pedestal: [1.4,0.9],
      stone: 'b9bcb6',
      color: '6f9a84'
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
