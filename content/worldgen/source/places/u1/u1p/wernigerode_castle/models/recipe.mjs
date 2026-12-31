// Wernigerode Castle: Neo-Gothic castle on a wooded hill: stone ranges with half-timbered upper floors and steep slate roofs round a courtyard, a tall square tower with a slate spire, a thin green chapel spire and round corner towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wernigerode_castle',
  title: 'Wernigerode Castle',
  anchor: [10.79499846,51.83048781],
  heading: 48.81407483,
  description: 'Neo-Gothic castle on a wooded hill: stone ranges with half-timbered upper floors and steep slate roofs round a courtyard, a tall square tower with a slate spire, a thin green chapel spire and round corner towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.4,
    z: -33.9,
    step: 6,
    nx: 15,
    h: [-7.5,-5.7,-4,-2.6,-1.3,0,0.9,1.8,2.5,3.2,3.7,4.1,4.5,4.9,5.2,-7.4,-5.5,-4,-2.4,-1.1,0,1.1,1.9,2.6,3.2,3.6,4,4.3,4.6,4.9,-7.4,-5.6,-4,-2.5,-1.2,0.1,1,1.8,2.5,3,3.5,3.9,4.1,4.4,4.6,-7.6,-5.9,-4.1,-2.7,-1.4,-0.2,0.8,1.6,2.2,2.8,3.2,3.5,3.9,4,4.2,-7.9,-6.1,-4.6,-3.2,-1.8,-0.8,0.3,1.2,1.8,2.4,2.8,3.1,3.4,3.6,3.7,-8.3,-6.7,-5.1,-3.7,-2.5,-1.3,-0.4,0.4,1.3,1.8,2.2,2.6,2.8,3,3.1,-8.9,-7.3,-5.8,-4.6,-3.4,-2.2,-1.2,-0.3,0.4,1.1,1.5,1.9,2.2,2.3,2.4,-9.7,-8.1,-6.8,-5.5,-4.3,-3.3,-2.3,-1.3,-0.5,0.1,0.7,1.1,1.3,1.5,1.7,-10.4,-9.1,-7.8,-6.5,-5.5,-4.4,-3.4,-2.5,-1.6,-1,-0.5,0,0.3,0.5,0.6,-11.4,-10.2,-8.9,-7.8,-6.7,-5.7,-4.7,-3.8,-3,-2.3,-1.7,-1.3,-0.9,-0.6,-0.6,-12.5,-11.3,-10.2,-9.1,-8.1,-7.1,-6.1,-5.3,-4.4,-3.7,-3.1,-2.6,-2.3,-2,-1.8,-13.6,-12.6,-11.6,-10.6,-9.6,-8.6,-7.7,-6.9,-6,-5.3,-4.7,-4.2,-3.8,-3.5,-3.4,-14.9,-13.9,-12.9,-12,-11.2,-10.2,-9.4,-8.5,-7.8,-7.1,-6.4,-6,-5.5,-5.2,-5.1]
  }
};

const design = {
  front: 45,
  tone: { wall: 'b0926c', wall2: '5c4434', trim: 'cdb38c', roof: '474c57', base: '94795a', glass: '2f3840', door: '4a3022' },
  mat: { wall: 'stone_sandstone', wall2: 'wood_vertical', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-31,-6],[-34,26],[-23.5,27],[-22.4,13],[-20,1],[-17,-4],[-16,-19],[-22,-22.6]] },
      h: 15.3,
      floors: [3.6,3.6,3.6,2.8],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.1,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        rows: { "3": { style: 'victorian', bay: 2.2, w: 1.2, h: 0.66, head: 'flat', surround: 'flat', trim: 'e8dfca' } }
      },
      base: { h: 1.2 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', rise: 9, over: 0.45 }
    },
    {
      of: { ring: [[-25,27],[-25,13.7],[4,14.4],[10,7],[14.5,14],[13,23.3],[10,22.1],[4.8,26.4],[-8.8,27]] },
      h: 16.3,
      floors: [3.6,3.6,3.6,2.8],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.1,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        rows: { "3": { style: 'victorian', bay: 2.2, w: 1.2, h: 0.66, head: 'flat', surround: 'flat', trim: 'e8dfca' } }
      },
      base: { h: 1.2 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', rise: 9.5, over: 0.45 }
    },
    {
      of: { ring: [[10,22],[10,7],[12,-4],[26,2],[33.8,6.3],[28.6,17],[21,22]] },
      h: 14.3,
      floors: [3.6,3.6,3.6,2.8],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.1,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        rows: { "3": { style: 'victorian', bay: 2.2, w: 1.2, h: 0.66, head: 'flat', surround: 'flat', trim: 'e8dfca' } }
      },
      base: { h: 1.2 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', rise: 7.5, over: 0.45 }
    },
    {
      of: { ring: [[12,-4],[12.3,-21.6],[20,-20.5],[20,-12],[21.5,0],[28,3.2],[25,6]] },
      h: 15.600000000000001,
      floors: [3.6,3.6,3.6,2.8],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.1,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        rows: { "3": { style: 'victorian', bay: 2.2, w: 1.2, h: 0.66, head: 'flat', surround: 'flat', trim: 'e8dfca' } }
      },
      base: { h: 1.2 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', rise: 7, over: 0.45 }
    },
    {
      of: { ring: [[-16,-8.5],[-15.6,-20],[-12,-24],[-5,-25],[0,-22.6],[13,-22],[13,-8.5]] },
      h: 17.3,
      floors: [3.6,3.6,3.6,2.8],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.1,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        rows: { "3": { style: 'victorian', bay: 2.2, w: 1.2, h: 0.66, head: 'flat', surround: 'flat', trim: 'e8dfca' } }
      },
      base: { h: 1.2 },
      courses: [3],
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'hip', rise: 8.5, over: 0.45 }
    },
    {
      of: { circle: [-7.6,-25,4.6,8,0] },
      near: 1,
      h: 19,
      floors: 4,
      face: { style: 'lancet', bay: 3, w: 0.9, h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.5,-7],
      w: 7.4,
      h: 29,
      stages: [3,1.2,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1, h: 0.6, head: 'pointed' },
      pinnacles: 2.6,
      top: 'pyramid',
      topH: 13,
      topColor: '3d424d',
      finial: 'spire',
      deg: 0,
      quoins: true
    },
    {
      t: 'tower',
      at: [-8.4,-27.6],
      w: 2.8,
      n: 8,
      h: 25,
      stages: [3,1],
      top: 'spire',
      topH: 9,
      topColor: '6f9a88',
      finial: 'cross',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-33.6,27],
      r: 4.7,
      n: 14,
      h: 16.5,
      stages: [2,1],
      faces: {  },
      belfry: { n: 1, w: 0.8, h: 0.5 },
      crenel: false,
      top: 'cone',
      topH: 7.5,
      topColor: '474c57',
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [29.5,12],
      r: 3.8,
      n: 8,
      h: 17,
      stages: [2,1],
      belfry: { n: 1, w: 0.8, h: 0.55 },
      top: 'cone',
      topH: 8,
      topColor: '474c57',
      finial: 'spire'
    },
    {
      t: 'tower',
      near: 1,
      at: [-4.6,28.6],
      r: 2.6,
      n: 8,
      h: 21,
      stages: [3,1],
      belfry: { n: 1, w: 0.7, h: 0.6 },
      top: 'spire',
      topH: 6.5,
      topColor: '474c57',
      finial: 'ball'
    },
    {
      t: 'tower',
      near: 1,
      at: [13.6,23],
      r: 2.2,
      n: 8,
      h: 19.5,
      stages: [3,1],
      belfry: { n: 1, w: 0.6, h: 0.6 },
      top: 'spire',
      topH: 6,
      topColor: '474c57',
      finial: 'ball'
    },
    {
      t: 'tower',
      near: 1,
      at: [-30.5,-8],
      r: 3,
      n: 8,
      h: 19,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.6 },
      top: 'spire',
      topH: 8,
      topColor: '474c57',
      finial: 'ball'
    },
    {
      t: 'tower',
      near: 1,
      at: [20.3,-20],
      r: 2.4,
      n: 8,
      h: 18,
      stages: [2,1],
      belfry: { n: 1, w: 0.6, h: 0.6 },
      top: 'spire',
      topH: 6,
      topColor: '474c57',
      finial: 'ball'
    },
    {
      t: 'chimneys',
      near: 1,
      at: [[-27,8,25,0.9,0.9],[-12,20,26,0.9,0.9],[3,19,26,0.9,0.9],[22,13,23,0.9,0.9],[6,-16,27,0.9,0.9]],
      color: '8a7560'
    },
    { t: 'dormers', near: 2, mass: 0, edges: 'all', bay: 4.4, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 1, edges: 'all', bay: 4.4, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 2, edges: 'all', bay: 4.4, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 3, edges: 'all', bay: 4.4, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'dormers', near: 2, mass: 4, edges: 'all', bay: 4.4, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'gable', near: 1, mass: 1, edge: 0, w: 6.46, h: 4.6, window: true },
    { t: 'gable', near: 1, mass: 1, edge: 7, w: 5.699999999999999, h: 4.6, window: true },
    { t: 'gable', near: 1, mass: 2, edge: 4, w: 7.6, h: 4.6, window: true }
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
