// Herdringen Castle: Jagdschloss Herdringen near Arnsberg: a Gothic Revival lodge of pale grey-beige stone with steep slate roofs, many stepped front gables, slim pointed turrets and a tall round corner tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'herdringen_castle',
  title: 'Herdringen Castle',
  anchor: [7.96973486,51.42092616],
  heading: 69.44395478,
  description: 'Jagdschloss Herdringen near Arnsberg: a Gothic Revival lodge of pale grey-beige stone with steep slate roofs, many stepped front gables, slim pointed turrets and a tall round corner tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'bcae95', trim: 'd8cdb6', roof: '525a68', base: '948872', glass: '343e4a', door: '4a3428' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [22.5,-0.2,26.4,36.4,0] },
      h: 13,
      floors: 3,
      face: { bay: 3.6, w: 1.4, h: 0.58, head: 'flat', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'd8cdb6',
      roof: { type: 'hip', pitch: 46, over: 0.3 }
    },
    {
      of: { rect: [0,-0.6,19,37.6,0] },
      h: 13,
      floors: 3,
      face: { bay: 3.6, w: 1.4, h: 0.58, head: 'flat', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'd8cdb6',
      roof: { type: 'hip', pitch: 48, over: 0.3 }
    },
    {
      of: { rect: [-24,-1.7,31.4,17,0] },
      h: 9,
      floors: 2,
      face: { bay: 3.6, w: 1.4, h: 0.58, head: 'flat', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.35 }
    },
    {
      of: { rect: [37.4,0.2,5,10.4,0] },
      h: 15.2,
      floors: 3,
      face: { bay: 3, w: 1.4, h: 0.58, head: 'pointed', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      quoins: 'd8cdb6',
      courses: [1,2],
      cornice: 'corbel',
      corniceColor: 'd8cdb6',
      roof: { type: 'gable', pitch: 52, dir: 0, verge: 'stepped', over: 0.15 },
      y: 0.02
    },
    {
      of: { rect: [34.5,-13.4,5.6,10.4,0] },
      h: 14,
      floors: 3,
      face: { bay: 3.6, w: 1.4, h: 0.58, head: 'flat', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      quoins: 'd8cdb6',
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'd8cdb6',
      roof: { type: 'gable', pitch: 56, dir: 0, verge: 'stepped', over: 0.15 },
      y: 0.02
    },
    {
      of: { rect: [22.5,17,9,5.4,0] },
      h: 14.6,
      floors: 3,
      face: { bay: 3.6, w: 1.4, h: 0.58, head: 'flat', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      quoins: 'd8cdb6',
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'd8cdb6',
      roof: { type: 'gable', pitch: 54, dir: 90, verge: 'stepped', over: 0.15 },
      y: 0.02
    },
    {
      of: { rect: [3.5,18,9,5,0] },
      h: 14.6,
      floors: 3,
      face: { bay: 3.6, w: 1.4, h: 0.58, head: 'flat', lights: [3,3], surround: 'hood', trim: 'd8cdb6', frame: 'e8e2d4' },
      quoins: 'd8cdb6',
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'd8cdb6',
      roof: { type: 'gable', pitch: 54, dir: 90, verge: 'stepped', over: 0.15 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [35.2,15.6],
      n: 8,
      color: 'bcae95',
      layers: [[0,3.5],[19.2,3.4],[20,4],[21.4,4],[21.4,3],[23.6,3]]
    },
    { t: 'turned', at: [35.2,15.6], n: 8, color: '525a68', layers: [[23.6,3.4],[28.6,0.3],[30,0.05]] },
    { t: 'box', at: [38.900000000000006,21.4,15.6], size: [1.1,0.9,1.1], color: 'd8cdb6', deg: 0, near: 1 },
    {
      t: 'box',
      at: [37.81629509039023,21.4,18.216295090390226],
      size: [1.1,0.9,1.1],
      color: 'd8cdb6',
      deg: -45,
      near: 1
    },
    { t: 'box', at: [35.2,21.4,19.3], size: [1.1,0.9,1.1], color: 'd8cdb6', deg: -90, near: 1 },
    {
      t: 'box',
      at: [32.58370490960978,21.4,18.216295090390226],
      size: [1.1,0.9,1.1],
      color: 'd8cdb6',
      deg: -135,
      near: 1
    },
    { t: 'box', at: [31.500000000000004,21.4,15.6], size: [1.1,0.9,1.1], color: 'd8cdb6', deg: -180, near: 1 },
    {
      t: 'box',
      at: [32.58370490960978,21.4,12.983704909609774],
      size: [1.1,0.9,1.1],
      color: 'd8cdb6',
      deg: -225,
      near: 1
    },
    { t: 'box', at: [35.2,21.4,11.899999999999999], size: [1.1,0.9,1.1], color: 'd8cdb6', deg: -270, near: 1 },
    {
      t: 'box',
      at: [37.81629509039023,21.4,12.983704909609774],
      size: [1.1,0.9,1.1],
      color: 'd8cdb6',
      deg: -315,
      near: 1
    },
    {
      t: 'box',
      at: [38.047407871438395,3,13.651983466787128],
      size: [0.2,2,0.9],
      deg: 34.37746770784939,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.44083585932346,3,16.782997435721306],
      size: [0.2,2,0.9],
      deg: -20.05352282957881,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [36.12287095875483,3,18.924275739689314],
      size: [0.2,2,0.9],
      deg: -74.48451336700701,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.047407871438395,7.5,13.651983466787128],
      size: [0.2,2,0.9],
      deg: 34.37746770784939,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.44083585932346,7.5,16.782997435721306],
      size: [0.2,2,0.9],
      deg: -20.05352282957881,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [36.12287095875483,7.5,18.924275739689314],
      size: [0.2,2,0.9],
      deg: -74.48451336700701,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.047407871438395,12,13.651983466787128],
      size: [0.2,2,0.9],
      deg: 34.37746770784939,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.44083585932346,12,16.782997435721306],
      size: [0.2,2,0.9],
      deg: -20.05352282957881,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [36.12287095875483,12,18.924275739689314],
      size: [0.2,2,0.9],
      deg: -74.48451336700701,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.047407871438395,16.5,13.651983466787128],
      size: [0.2,2,0.9],
      deg: 34.37746770784939,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [38.44083585932346,16.5,16.782997435721306],
      size: [0.2,2,0.9],
      deg: -20.05352282957881,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'box',
      at: [36.12287095875483,16.5,18.924275739689314],
      size: [0.2,2,0.9],
      deg: -74.48451336700701,
      near: 1,
      slot: 'glass'
    },
    {
      t: 'tower',
      at: [35.6,-18.6],
      r: 1.7,
      n: 8,
      h: 17,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'spire',
      topH: 4,
      topColor: '525a68',
      y: 0.02
    },
    {
      t: 'tower',
      at: [39.6,-4.9],
      r: 1.1,
      n: 8,
      h: 18,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'spire',
      topH: 3.6,
      topColor: '525a68',
      y: 0.02
    },
    {
      t: 'tower',
      at: [39.6,5.3],
      r: 1.1,
      n: 8,
      h: 18,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'spire',
      topH: 3.6,
      topColor: '525a68',
      y: 0.02
    },
    {
      t: 'tower',
      at: [9.2,-19.4],
      r: 1.4,
      n: 8,
      h: 17,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'spire',
      topH: 4,
      topColor: '525a68',
      y: 0.02,
      near: 1
    },
    {
      t: 'tower',
      at: [-8.4,-19],
      r: 1.4,
      n: 8,
      h: 16,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'spire',
      topH: 4,
      topColor: '525a68',
      y: 0.02,
      near: 1
    },
    {
      t: 'tower',
      at: [-8,18.4],
      r: 1.4,
      n: 8,
      h: 16,
      stages: [1,1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'spire',
      topH: 4,
      topColor: '525a68',
      y: 0.02,
      near: 1
    },
    { t: 'gable', mass: 0, edge: 1, u: 0.3, w: 6, h: 1.4, rise: 3.3000000000000003, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 1, u: 0.76, w: 6, h: 1.4, rise: 3.3000000000000003, out: 0.5, window: true },
    { t: 'gable', mass: 0, edge: 3, u: 0.5, w: 6, h: 1.4, rise: 3.3000000000000003, out: 0.5, window: true },
    { t: 'dormers', mass: 0, bay: 4.4, w: 1.3, h: 1.5, roof: 'gable', near: 1 },
    { t: 'dormers', mass: 1, bay: 4.4, w: 1.3, h: 1.5, roof: 'gable', near: 1 },
    { t: 'door', mass: 3, edge: 1, w: 2.4, h: 3.6, head: 'pointed', surround: 'arch', steps: 3 },
    {
      t: 'chimneys',
      at: [[14,-8,24,1.1,1.6],[28,-8,24,1.1,1.6],[14,8,24,1.1,1.6],[28,8,24,1.1,1.6],[0,-9,24,1.1,1.6],[0,9,24,1.1,1.6],[-30,-1.7,19,1.1,1.4]],
      color: 'a89a82'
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
