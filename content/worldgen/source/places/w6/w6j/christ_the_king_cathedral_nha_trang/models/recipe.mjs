// Christ the King Cathedral, Nha Trang: Christ the King Cathedral on its rock in Nha Trang: a grey stone Gothic church with a tall square clock tower over the door, open pointed arcades along both sides under battlements, a higher clerestory and a polygonal apse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'christ_the_king_cathedral_nha_trang',
  title: 'Christ the King Cathedral, Nha Trang',
  anchor: [109.1881208,12.2467969],
  heading: 166,
  description: 'Christ the King Cathedral on its rock in Nha Trang: a grey stone Gothic church with a tall square clock tower over the door, open pointed arcades along both sides under battlements, a higher clerestory and a polygonal apse.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15,
    z: -28.2,
    step: 6,
    nx: 6,
    h: [-0.8,-0.9,-0.9,-0.9,-0.9,-0.9,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-0.3,-0.3,-0.4,-0.5,-0.7,-0.8,0,0,-0.1,-0.3,-0.5,-0.7,0.3,0.2,0.1,-0.1,-0.4,-0.7,0.5,0.3,0.1,-0.1,-0.3,-0.6,0.6,0.3,0.1,0,-0.2,-0.4,0.7,0.4,0.1,0.1,0,-0.2,0.8,0.6,0.4,0.2,0.1,-0.1,1,0.9,0.6,0.3,0.1,-0.1]
  }
};

const design = {
  front: 2,
  tone: { wall: '8f877a', trim: 'b0a894', roof: '6b625a', base: '746c60', glass: '343a44', door: '5a3424' },
  mat: { wall: 'stone_granite', roof: 'tile_flat', trim: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.6,11.4,34,0] },
      h: 13.4,
      floors: [6.6,6.8],
      face: { style: 'lancet', bay: 4.2, w: 1.2, h: 0.55, rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.1 }
    },
    {
      of: { rect: [-7.9,0.3,4.6,32.2,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 2.7, h: 0.82, glass: '2e2b28', surround: 'hood', frame: 'b0a894' },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.8 } },
      cornice: 'corbel'
    },
    {
      of: { rect: [7.9,0.3,4.6,32.2,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.2, w: 2.7, h: 0.82, glass: '2e2b28', surround: 'hood', frame: 'b0a894' },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.8 } },
      cornice: 'corbel'
    },
    {
      of: { ring: [[-5.7,16.4],[5.7,16.4],[5.7,18.2],[3,20.6],[-3,20.6],[-5.7,18.2]] },
      h: 12,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.4, h: 0.7, lights: [2,3], surround: 'hood', frame: 'b0a894', sillAt: 0.2 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: { rect: [0,-17.6,20.4,3.2,0] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.8, h: 0.66, lights: [2,3], surround: 'hood', frame: 'b0a894', sillAt: 0.2 },
      faces: { "0": 'blank' },
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.7, h: 0.8 } },
      cornice: 'corbel',
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0,-18.4],
      w: 7.4,
      h: 30,
      y: 0.02,
      stages: [2.2,1.4,1.6,0.9],
      shrink: 0.985,
      belfry: { n: 2, w: 1.1, h: 0.66, head: 'pointed' },
      clock: { r: 1.15 },
      buttress: 0.9,
      quoins: true,
      top: 'pyramid',
      topH: 2.6,
      topColor: '6b625a',
      pinnacles: true,
      finial: 'cross',
      finialH: 2
    },
    { t: 'portal', mass: 4, edge: 2, w: 5, h: 6.4, d: 2.6, doorW: 2.6, doorH: 4.2, rise: 2, roofColor: 'b0a894' },
    { t: 'rose', mass: 4, edge: 2, y: 12.4, r: 1.8, petals: 10 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.2, w: 0.8, d: 0.9, h: 6.4, pinnacle: 0.9 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.2, w: 0.8, d: 0.9, h: 6.4, pinnacle: 0.9 },
    { t: 'steps', mass: 4, edge: 2, w: 8, h: 0.8, out: 3.6, n: 4 }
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
