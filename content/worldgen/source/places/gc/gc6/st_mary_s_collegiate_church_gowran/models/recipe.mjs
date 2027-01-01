// St. Mary's Collegiate Church, Gowran: St. Mary's Collegiate Church in Gowran: a medieval church of gray limestone. A broad square battlemented tower stands between the roofed choir, still in use, and the roofless nave with its battlemented arcade walls and broken aisle walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_collegiate_church_gowran',
  title: 'St. Mary\'s Collegiate Church, Gowran',
  anchor: [-7.064714,52.6289139],
  heading: 84,
  description: 'St. Mary\'s Collegiate Church in Gowran: a medieval church of gray limestone. A broad square battlemented tower stands between the roofed choir, still in use, and the roofless nave with its battlemented arcade walls and broken aisle walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a7a49b', wall2: '95938b', trim: 'b5b2a8', base: '8f8d85', roof: '6d666c', glass: '3d4b48', door: '4b3a2e' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', trim: 'stone_limestone', base: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-2.6,3],[5.6,3],[4.9,-13.1],[-3.34,-12.9]] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.7,
        h: 0.58,
        sillAt: 0.24,
        lights: [2,3],
        frame: '8fa39a',
        glass: '3d4b48',
        trim: 'b5b2a8'
      },
      base: { h: 0.7, out: 0.12 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 88, pitch: 49, over: 0.15, verge: 'coped' }
    },
    {
      of: { ring: [[-6.44,-2.18],[-2.4,-2.36],[-2.6,-8.05],[-6.75,-7.87]] },
      h: 3.5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 99,
        w: 1.5,
        h: 0.7,
        sillAt: 0.24,
        lights: [2,3],
        frame: '8fa39a',
        glass: '3d4b48',
        trim: 'b5b2a8',
        n: 1
      },
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', dir: -2, pitch: 52, over: 0.1, verge: 'coped' }
    },
    {
      of: { ring: [[-2.95,13.1],[6.2,12.6],[6.3,2],[-3.5,2.3]] },
      y: 0.02,
      h: 11.4,
      floors: [6,5.4],
      face: { style: 'slits', bay: 99, n: 1, w: 0.6, h: 0.2, head: 'pointed' },
      base: { h: 1.1, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-2.95,13.1],[6.2,12.6],[6.3,2],[-3.5,2.3]] },
      grow: -0.22,
      y: 11.4,
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 99, n: 1, w: 0.7, h: 0.32, head: 'pointed' },
      courses: true,
      base: { h: 0.3, out: 0.22 },
      cornice: 'simple',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.2, gap: 0.75, h: 0.95 }, thick: 0.55 }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 3, u: 0.4, w: 1.5, h: 2.5, head: 'pointed', surround: 'arch' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 2.2,
      w: 3.2,
      h: 5.4,
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      frame: '8fa39a'
    },
    {
      t: 'wall',
      path: [[-3.2,13],[-2.7,39.2]],
      thick: 1.1,
      h: 8.6,
      ragged: 0.012,
      step: 9,
      holes: [
        { edge: 0, at: 4.4, n: 1, w: 3.8, h: 5, sill: 0, head: 'pointed' },
        { edge: 0, at: 11, n: 1, w: 3.8, h: 5, sill: 0, head: 'pointed' },
        { edge: 0, at: 17.6, n: 1, w: 3.8, h: 5, sill: 0, head: 'pointed' },
        { edge: 0, at: 23.2, n: 1, w: 2, h: 3.6, sill: 0, head: 'pointed' },
        { edge: 0, at: 2, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' },
        { edge: 0, at: 7.8, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' },
        { edge: 0, at: 14.4, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' },
        { edge: 0, at: 20.8, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-3.1900000000000004,13.2],[-2.7,39.1]],
      y: 8.58,
      thick: 0.55,
      h: 0.4,
      crenel: { w: 0.95, gap: 0.7, h: 0.9, t: 0.5 },
      near: 0
    },
    {
      t: 'wall',
      path: [[6.1,13],[6.6,39.2]],
      thick: 1.1,
      h: 8.6,
      ragged: 0.012,
      step: 9,
      holes: [
        { edge: 0, at: 4.4, n: 1, w: 3.8, h: 5, sill: 0, head: 'pointed' },
        { edge: 0, at: 11, n: 1, w: 3.8, h: 5, sill: 0, head: 'pointed' },
        { edge: 0, at: 17.6, n: 1, w: 3.8, h: 5, sill: 0, head: 'pointed' },
        { edge: 0, at: 23.2, n: 1, w: 2, h: 3.6, sill: 0, head: 'pointed' },
        { edge: 0, at: 2, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' },
        { edge: 0, at: 7.8, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' },
        { edge: 0, at: 14.4, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' },
        { edge: 0, at: 20.8, n: 1, w: 0.95, h: 0.95, sill: 6.3, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[6.109999999999999,13.2],[6.6,39.1]],
      y: 8.58,
      thick: 0.55,
      h: 0.4,
      crenel: { w: 0.95, gap: 0.7, h: 0.9, t: 0.5 },
      near: 1
    },
    {
      t: 'wall',
      path: [[-3.2,39.5],[1.6,39.4],[6.9,39.3]],
      thick: 1.15,
      h: [8.4,12.2,8.6],
      ragged: 0.06,
      step: 0.9,
      holes: [
        { edge: 0, at: 4, n: 1, w: 1.5, h: 5, sill: 3.4, head: 'pointed' },
        { edge: 1, at: 1, n: 1, w: 1.5, h: 5, sill: 3.4, head: 'pointed' }
      ]
    },
    {
      t: 'wall',
      path: [[-6.6,13.4],[-6.3,27],[-5.8,39.2]],
      thick: 0.95,
      h: [3.4,2.4,4.4],
      ragged: 0.5,
      slot: 'wall2',
      color: '95938b',
      holes: [{"edge":0,"at":5,"n":2,"bay":5,"w":1.4,"h":2.4,"sill":1.1,"head":"pointed"}]
    },
    {
      t: 'wall',
      path: [[11.3,13],[11.8,27],[17.7,27],[18.2,38.4],[6.9,39]],
      thick: 0.95,
      h: [4.4,5,5.4,5.6,6],
      ragged: 0.4,
      slot: 'wall2',
      color: '95938b',
      holes: [
        { edge: 0, at: 6, n: 2, bay: 5, w: 1.5, h: 2.6, sill: 1.3, head: 'pointed' },
        { edge: 2, at: 5.5, n: 2, bay: 4.4, w: 1.5, h: 3, sill: 1.4, head: 'pointed' }
      ]
    },
    {
      t: 'sheet',
      near: 0,
      slot: 'wall2',
      color: '95938b',
      faces: [
        [[-6.6,-0.6,17.200000000000003],[-3.6,-0.6,17.200000000000003],[-3.6,6.4,17.200000000000003],[-6.6,2.2,17.200000000000003]],
        [[-6.6,-0.6,18],[-3.6,-0.6,18],[-3.6,6.4,18],[-6.6,2.2,18]],
        [[-6.6,2.2,17.200000000000003],[-3.6,6.4,17.200000000000003],[-3.6,6.4,18],[-6.6,2.2,18]],
        [[-6.6,-0.6,17.200000000000003],[-6.6,2.2,17.200000000000003],[-6.6,2.2,18],[-6.6,-0.6,18]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'wall2',
      color: '95938b',
      faces: [
        [[-6.6,-0.6,23.8],[-3.6,-0.6,23.8],[-3.6,6.4,23.8],[-6.6,2.2,23.8]],
        [[-6.6,-0.6,24.599999999999998],[-3.6,-0.6,24.599999999999998],[-3.6,6.4,24.599999999999998],[-6.6,2.2,24.599999999999998]],
        [[-6.6,2.2,23.8],[-3.6,6.4,23.8],[-3.6,6.4,24.599999999999998],[-6.6,2.2,24.599999999999998]],
        [[-6.6,-0.6,23.8],[-6.6,2.2,23.8],[-6.6,2.2,24.599999999999998],[-6.6,-0.6,24.599999999999998]]
      ]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'wall2',
      color: '95938b',
      faces: [
        [[-6.6,-0.6,30.400000000000002],[-3.6,-0.6,30.400000000000002],[-3.6,6.4,30.400000000000002],[-6.6,2.2,30.400000000000002]],
        [[-6.6,-0.6,31.2],[-3.6,-0.6,31.2],[-3.6,6.4,31.2],[-6.6,2.2,31.2]],
        [[-6.6,2.2,30.400000000000002],[-3.6,6.4,30.400000000000002],[-3.6,6.4,31.2],[-6.6,2.2,31.2]],
        [[-6.6,-0.6,30.400000000000002],[-6.6,2.2,30.400000000000002],[-6.6,2.2,31.2],[-6.6,-0.6,31.2]]
      ]
    },
    { t: 'finial', at: [0.9,10.9,-13.1], h: 1.3, kind: 'cross', color: 'a7a49b' },
    { t: 'finial', near: 1, at: [-6.6,6,-5], h: 0.9, kind: 'cross', color: 'a7a49b' },
    { t: 'boxes', near: 1, slot: 'wall', at: [[-3.9,0,12.6,1.1,8.5,1.2,0],[6.8,0,12.2,1.1,8.5,1.2,0]] }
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
