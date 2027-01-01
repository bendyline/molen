// Fo Guang Shan Monastery: Fo Guang Shan monastery, seen up its axis: the triple gate, two long halls with orange tiled roofs, a colored gate building with white turrets, the cloister with a pagoda on each side, the Main Shrine under a double roof and a taller hall behind it; the tall golden standing Buddha rises to the east of the gate. The Buddha Museum next door is a separate landmark.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fo_guang_shan_monastery',
  title: 'Fo Guang Shan Monastery',
  anchor: [120.4452436,22.7517974],
  heading: 0.014604,
  description: 'Fo Guang Shan monastery, seen up its axis: the triple gate, two long halls with orange tiled roofs, a colored gate building with white turrets, the cloister with a pagoda on each side, the Main Shrine under a double roof and a taller hall behind it; the tall golden standing Buddha rises to the east of the gate. The Buddha Museum next door is a separate landmark.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -94.6,
    z: -89,
    step: 18,
    nx: 13,
    h: [-4.4,-4.4,-2.5,-1.4,-0.5,-0.5,-0.6,-1.8,-5,-9,-12.5,-13.1,-11.5,-3.3,-3.3,-1.3,0.7,1.6,0.6,0.4,-0.8,-3.1,-7.2,-10.9,-12.1,-10.3,-2.4,-1.3,-0.3,2.5,2.5,1.6,1.5,0.3,-1.9,-5,-8.1,-10.3,-9.3,-1.4,-0.5,0.6,2.4,2.4,1.6,1.6,1.1,-1.8,-3.8,-5.9,-7.7,-8.5,-1.6,-0.6,0.3,1.3,1.4,1.5,1.3,-0.1,-2.9,-4.9,-6.7,-7.4,-8,-2.6,-1.8,-1.7,-1.8,-0.7,0.1,-1,-2.8,-4.2,-7,-8.5,-8.2,-7.7,-3.8,-3.8,-3.9,-4.7,-3.7,-2.9,-3,-5,-7,-9.1,-10.5,-10.3,-9.8,-5.6,-5.6,-5.9,-6.8,-6.6,-5.5,-4.9,-5.9,-8.2,-10.9,-12.5,-12.3,-11.9,-6.5,-6.8,-7.8,-8.9,-8.9,-7.9,-6.7,-7,-9,-11.1,-13.1,-14.6,-14.5,-6.8,-7.8,-9,-11.1,-12.1,-11.7,-9,-8.1,-9.7,-12.3,-14.5,-16.4,-16,-7.8,-9.1,-10.4,-13.1,-15.1,-15.7,-13.6,-11.7,-12.8,-14.4,-15.8,-16,-15.7,-9.6,-11.2,-12.4,-14.8,-17.4,-18.9,-18.2,-17.6,-17.2,-16.6,-16,-15.1,-15.2,-12.3,-13.2,-14.6,-17.1,-19,-20.9,-22.2,-22.6,-20.9,-17.6,-15.5,-15.4,-15.4,-14,-14.9,-16.1,-17.7,-19.3,-21.4,-23.6,-23.8,-21.8,-18,-15.5,-14.9,-15,-15,-16,-17,-18.2,-19.9,-21.9,-23.1,-22.5,-20.3,-17.8,-15.7,-14.6,-16.1,-15.9,-16.6,-17.7,-18.8,-20.3,-22.1,-22.8,-22,-19.7,-17.6,-16.1,-16,-18.5,-17.2,-17,-17.8,-19.5,-21.9,-23.9,-24.5,-22.8,-19.4,-17.2,-16.9,-18.6,-23,-18.4,-18,-18.7,-20.8,-24.3,-27.4,-27.6,-23.9,-19.3,-17.6,-18.7,-22,-28.2,-19.4,-19.7,-21.1,-23.3,-27.6,-31,-29.1,-24,-19.4,-18.2,-20.2,-24.8,-31.8,-22.5,-23.3,-25.2,-27.4,-31.5,-33.4,-29.5,-23.5,-19.7,-18.9,-21.4,-26.8,-33.6,-28.1,-28.7,-29.7,-31.4,-34.5,-34.8,-30.3,-24.2,-20.2,-19.4,-22.7,-29.1,-36.5,-34.1,-34,-34.1,-35.1,-36.6,-36,-32.1,-26.6,-22.3,-21.7,-25.8,-33.1,-41.4,-37.7,-38.1,-38,-38.1,-38.4,-37.8,-34.9,-30,-25.8,-25.3,-30,-38,-46.4,-39.9,-40.5,-40.7,-41,-41,-40.3,-37.7,-33.2,-29,-28.3,-33.6,-42.7,-50.6,-41.3,-42,-42.4,-43.2,-43.5,-42.7,-39.5,-34.9,-30.7,-30.1,-36,-45.5,-53.1]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'e2d6c2',
    wall2: 'dd9145',
    trim: 'efe6d2',
    roof: 'cf7643',
    roof2: 'd9a93a',
    base: 'b8ad98',
    glass: '4a4a46',
    door: 'b3322a',
    gold: 'e2b540',
    metal: 'd9a93a'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'tile_glazed',
    roof2: 'metal_painted',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [0,0,69.6,33.6,0] },
      h: 8.6,
      floors: 1,
      color: 'd9cbb2',
      face: { style: 'shoji', bay: 5, w: 3.4, h: 0.66, sillAt: 0.04, glass: '5a2f22', frame: '8c3a2a' },
      base: { h: 1, out: 0.3 },
      pilasters: { bay: 5, w: 0.8, d: 0.7, y: 0, color: 'a94a32' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, top: 12, over: 2.6, color: 'cf7643' }
    },
    {
      of: { rect: [0,0,53,19,0] },
      y: 11.4,
      h: 3.4,
      floors: 1,
      color: 'c9a06a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 8.4, over: 3, lift: 0.8, gablet: 0.45, gableColor: 'c8843e', crest: 'c9632e' }
    },
    {
      of: {
        ring: [[-24.4,-35.9],[34.5,-36.1],[34.6,-40.2],[48.9,-40],[48.8,-69],[35.3,-68.9],[35.1,-74.4],[-24.9,-75.5],[-25,-70.6],[-35,-65.2],[-35.1,-41],[-24.3,-40.3]]
      },
      h: 19,
      floors: 5,
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.56, glass: '4a4a46' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1.4, color: 'cf7643' }
    },
    {
      of: { rect: [5.4,-59.6,46,47,0] },
      h: 27,
      floors: 7,
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.56, glass: '4a4a46' },
      cornice: 'eaves',
      roof: { type: 'irimoya', rise: 9.5, over: 1.8, lift: 0.5, gablet: 0.4, gableColor: 'c8843e' }
    },
    {
      of: { rect: [83.3,-44.4,42,28.7,-1.2] },
      h: 15.5,
      floors: 4,
      color: 'e6cf9f',
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.5, glass: '4a4a46' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 1.4 }
    },
    {
      of: { rect: [-67.8,-42.3,41.6,24.9,1.6] },
      h: 15.5,
      floors: 4,
      color: 'e6cf9f',
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.5, glass: '4a4a46' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 1.4 }
    },
    {
      of: { rect: [-33.4,82,8,55,0] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 4, w: 3, h: 0.7, glass: '6a5038', frame: 'a94a32' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.7 }
    },
    {
      of: { rect: [38.1,82,8,56,0] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 4, w: 3, h: 0.7, glass: '6a5038', frame: 'a94a32' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.7 }
    },
    {
      of: { rect: [4,113.7,83,8,0.4] },
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 4, w: 3, h: 0.7, glass: '6a5038', frame: 'a94a32' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 0.7 }
    },
    {
      of: { rect: [0.4,113.8,13,10,0.4] },
      h: 6.8,
      floors: 1,
      color: 'efe6d2',
      face: { style: 'shoji', n: 1, w: 6, h: 0.7, sillAt: 0.02, glass: '5a2f22', frame: 'a94a32' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.6, over: 1.4, lift: 0.5, gablet: 0.4 }
    },
    {
      of: { rect: [-36,40.6,13.8,27.4,0] },
      h: 7,
      floors: 1,
      color: 'd9b066',
      face: { style: 'shoji', bay: 4.4, w: 3, h: 0.6, glass: '6a5038', frame: 'a94a32' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 1.4, color: 'e0a53c' }
    },
    {
      of: { rect: [42.2,39.2,23.4,27,2] },
      h: 7,
      floors: 1,
      color: 'd9b066',
      face: { style: 'shoji', bay: 4.4, w: 3, h: 0.6, glass: '6a5038', frame: 'a94a32' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 1.4, color: 'e0a53c' }
    },
    {
      of: { rect: [2.25,182.75,65.11,15.72,7.15] },
      h: 11.5,
      floors: 3,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.4, w: 1.8, h: 0.5, glass: '5a4a3c' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2, color: 'c9c2b2' }
    },
    {
      of: { rect: [2.13,183.74,10,17.4,7.15] },
      h: 14,
      floors: 1,
      color: 'b8402f',
      face: { style: 'arched', n: 1, w: 4.6, h: 0.6, sillAt: 0.01, glass: '3a2a22' },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-32.55,259.85,17.06,69.27,4.71] },
      h: 7.6,
      floors: 2,
      color: 'e9e4da',
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.5, glass: '4a4a46' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, top: 9.8, over: 1.8 }
    },
    {
      of: { rect: [-32.55,259.85,13.06,62.27,4.71] },
      y: 9.4,
      h: 4.4,
      floors: 1,
      color: 'e9e4da',
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6.4, over: 1.8, lift: 0.6, gablet: 0.45, gableColor: 'd9c39a' }
    },
    {
      of: { rect: [25.55,268.35,15.34,71.61,10.14] },
      h: 7.6,
      floors: 2,
      color: 'e9e4da',
      face: { style: 'modern', bay: 4.6, w: 2, h: 0.5, glass: '4a4a46' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, top: 9.8, over: 1.8 }
    },
    {
      of: { rect: [25.55,268.35,11.34,64.61,10.14] },
      y: 9.4,
      h: 4.4,
      floors: 1,
      color: 'e9e4da',
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 6.4, over: 1.8, lift: 0.6, gablet: 0.45, gableColor: 'd9c39a' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [69.2,45.9],
      r: 6,
      n: 8,
      h: 17.5,
      stages: [1,1,1,1],
      shrink: 0.93,
      belfry: false,
      slot: 'wall',
      color: 'efeae0',
      cornice: 'eaves',
      top: 'flared',
      topH: 4.6,
      topColor: 'cf7643',
      finial: 'ball'
    },
    {
      t: 'tower',
      at: [-68.6,48.8],
      r: 6,
      n: 8,
      h: 17.5,
      stages: [1,1,1,1],
      shrink: 0.93,
      belfry: false,
      slot: 'wall',
      color: 'efeae0',
      cornice: 'eaves',
      top: 'flared',
      topH: 4.6,
      topColor: 'cf7643',
      finial: 'ball'
    },
    {
      t: 'turned',
      near: 1,
      at: [-27.1,187.74],
      slot: 'trim',
      color: 'f1ede4',
      layers: [[0,1.8],[14,1.6],[14.1,2.1],[15,2.1],[15.1,1.5],[16.6,1],[17.6,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-20.65,188.54],
      slot: 'trim',
      color: 'f1ede4',
      layers: [[0,1.8],[14,1.6],[14.1,2.1],[15,2.1],[15.1,1.5],[16.6,1],[17.6,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [23.01,194.02],
      slot: 'trim',
      color: 'f1ede4',
      layers: [[0,1.8],[14,1.6],[14.1,2.1],[15,2.1],[15.1,1.5],[16.6,1],[17.6,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [29.46,194.83],
      slot: 'trim',
      color: 'f1ede4',
      layers: [[0,1.8],[14,1.6],[14.1,2.1],[15,2.1],[15.1,1.5],[16.6,1],[17.6,0.1]]
    },
    {
      t: 'dome',
      near: 1,
      at: [2.13,183.74],
      y: 14,
      r: 4,
      n: 8,
      drum: 1.6,
      rise: 3.4,
      wins: 0,
      shape: 'dome',
      color: 'f1ede4',
      dome: 'd9b04a',
      roofSlot: 'roof2',
      lantern: 0,
      finial: 'ball'
    },
    {
      t: 'gate',
      at: [-13,310.6],
      deg: 8.4,
      w: 29,
      h: 7.6,
      thick: 2.4,
      color: 'efece4',
      arches: [{"u":0.2,"w":3.4,"h":4.4},{"u":0.5,"w":5.6,"h":5.4},{"u":0.8,"w":3.4,"h":4.4}],
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 1.3, color: 'cf7643' }
    },
    {
      t: 'gate',
      at: [-12.96,310.4],
      deg: 8.4,
      w: 13,
      h: 10.6,
      thick: 2.9,
      color: 'efece4',
      arches: [{"w":5.6,"h":5.4}],
      cornice: 'none',
      roof: { type: 'hip', pitch: 36, over: 1.5, color: 'cf7643' }
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: 'b3322a',
      at: [[-21.58,0,309.13,3.6,4.3,0.4,8.4],[-4.36,0,311.67,3.6,4.3,0.4,8.4]]
    },
    { t: 'wall', path: [[-29.4,308.4],[-36.6,323.6]], h: 4.6, thick: 1, slot: 'trim', color: 'efece4' },
    { t: 'wall', path: [[3.4,313],[5.2,330.4]], h: 4.6, thick: 1, slot: 'trim', color: 'efece4' },
    { t: 'turned', at: [86,319], slot: 'door', color: 'a33a30', layers: [[0,7.4],[2.2,7],[2.21,5.6]] },
    {
      t: 'turned',
      at: [86,319],
      slot: 'roof2',
      color: 'dfae3a',
      layers: [[2,5],[4,4.7],[14,4],[22,4.5],[25,4.3],[27.4,2.6],[28.2,1.5],[29,1.6],[31,2.2],[33,2],[34,1.2],[35.4,0.9],[36.2,0.2]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof2',
      color: 'd6a434',
      at: [[81.4,9,320.6,1.6,17,3,8],[90.6,14,321.6,1.6,11,3.4,-6]]
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
