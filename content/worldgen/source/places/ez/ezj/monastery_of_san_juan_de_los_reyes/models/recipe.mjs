// Monastery of San Juan de los Reyes: A Franciscan monastery in Toledo of the late fifteenth century. A tall single-nave Gothic church with an octagonal lantern and many pinnacles stands along one side of a two-storey cloister with traceried arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_san_juan_de_los_reyes',
  title: 'Monastery of San Juan de los Reyes',
  anchor: [-4.0317004,39.8578112],
  heading: 92,
  description: 'A Franciscan monastery in Toledo of the late fifteenth century. A tall single-nave Gothic church with an octagonal lantern and many pinnacles stands along one side of a two-storey cloister with traceried arches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[30.34,5.39],[32.77,9.44],[37.71,6.52],[31.86,-3.37],[37.25,-6.54],[34.31,-11.94],[30.96,-9.54],[18.03,-31.56],[17.58,-31.54],[12.7,-39.86],[7.99,-36.94],[29.44,-0.54],[1.83,16.72],[4.54,22.12]]
    },
    { ring: [[-17.38,-21.15],[-17.56,-19.77],[-13.62,-12.1],[13.34,-27.95],[7.99,-36.94]] }
  ],
  ground: {
    x: -43,
    z: -45,
    step: 6,
    nx: 16,
    h: [5.3,5.6,5.7,5.7,5.6,5.4,5.2,4.9,4.5,4.1,3.5,3,2.4,1.8,1.3,0.7,4.7,4.9,5,5,4.9,4.7,4.5,4.2,3.8,3.4,2.9,2.4,1.9,1.3,0.7,0.1,4,4.2,4.3,4.3,4.3,4.1,3.9,3.6,3.2,2.8,2.3,1.8,1.3,0.7,0.1,-0.5,3.5,3.7,3.8,3.8,3.7,3.5,3.3,3,2.6,2.2,1.7,1.2,0.7,0.1,-0.5,-1.1,2.9,3.2,3.3,3.2,3.2,3,2.8,2.5,2,1.5,1.1,0.6,0.1,-0.5,-1.1,-1.8,2.4,2.7,2.8,2.7,2.7,2.4,2.2,1.8,1.4,0.9,0.4,-0.1,-0.7,-1.3,-1.9,-2.7,1.9,2.2,2.3,2.2,2.2,1.9,1.6,1.2,0.7,0.2,-0.3,-0.9,-1.5,-2.1,-2.8,-3.5,1.4,1.6,1.7,1.7,1.6,1.3,0.9,0.5,0,-0.6,-1.2,-1.7,-2.4,-3,-3.7,-4.4,0.5,0.7,0.9,0.8,0.8,0.5,0.1,-0.3,-0.9,-1.5,-2.1,-2.7,-3.3,-3.9,-4.6,-5.4,-0.4,-0.2,0,0,-0.1,-0.4,-0.8,-1.2,-1.8,-2.4,-3,-3.6,-4.2,-4.9,-5.5,-6.4,-1.2,-1,-0.9,-0.9,-1,-1.3,-1.7,-2.1,-2.7,-3.2,-3.9,-4.5,-5.1,-5.8,-6.6,-7.4,-2.1,-1.9,-1.7,-1.8,-1.9,-2.2,-2.6,-3,-3.6,-4.1,-4.7,-5.4,-6.1,-6.8,-7.6,-8.5,-3,-2.8,-2.7,-2.8,-2.9,-3.2,-3.7,-4.1,-4.6,-5.2,-5.8,-6.5,-7.2,-8.1,-8.9,-9.9,-4,-3.9,-3.8,-4,-4.2,-4.5,-4.9,-5.3,-5.9,-6.4,-7.1,-7.8,-8.5,-9.4,-10.3,-11.3,-5.1,-5,-4.9,-5.1,-5.4,-5.7,-6.1,-6.6,-7.1,-7.7,-8.3,-9.1,-9.8,-10.8,-11.7,-12.8,-6.3,-6.2,-6.2,-6.4,-6.6,-7,-7.4,-7.9,-8.5,-9.1,-9.8,-10.5,-11.3,-12.3,-13.2,-14.4,-7.5,-7.4,-7.4,-7.6,-7.9,-8.2,-8.7,-9.3,-9.9,-10.6,-11.3,-12,-12.8,-13.8,-14.8,-15.9]
  }
};

const design = {
  front: 9,
  tone: { wall: 'dcc9a8', trim: 'e6d8bd', roof: 'b08263', base: 'b9a27f', glass: '3b3a38', door: '5a4030', wall2: 'cdb48c' },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_ashlar',
    trim: 'stone_limestone',
    roof: 'tile_ceramic',
    base: 'stone_granite'
  },
  masses: [
    {
      of: {
        ring: [[5.5,37.2],[3.1,32.3],[6.8,28.5],[6.8,26.2],[-17.6,-19.8],[-20.4,-16.5],[-24.7,-20.7],[-32.6,-16.7],[-33,-9.6],[-37.9,-9.7],[-13.3,35.4],[-4.5,40.5]]
      },
      h: 13,
      floors: 1,
      slot: 'wall2',
      face: { style: 'gothic', bay: 8.4, w: 1.6, h: 0.42, sillAt: 0.45 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, color: 'a99a80' }
    },
    {
      of: { rect: [-11.077900000000001,16.867199999999997,44,14.4,61.4] },
      h: 22,
      floors: [13,9],
      face: { style: 'gothic', bay: 8.4, w: 2.2, h: 0.6, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 16, over: 0 }
    },
    {
      of: { rect: [-22.7176,-4.468200000000001,14,22,61.4] },
      h: 23.4,
      floors: [13,10.4],
      face: { style: 'gothic', bay: 12, n: 1, w: 2.6, h: 0.56, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.55, gap: 0.45, h: 0.7 } }
    },
    {
      of: { circle: [-22.7176,-4.468200000000001,7.6,8,83.9] },
      h: 31,
      floors: [25,6],
      face: { style: 'gothic', bay: 9, n: 1, w: 1.9, h: 0.62, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.55, gap: 0.45, h: 0.7 } }
    },
    {
      of: { apse: [-25.5916,-9.7362,7.4,241.4,5,1] },
      h: 22,
      floors: [12,10],
      face: { style: 'gothic', bay: 9, n: 1, w: 1.7, h: 0.62, rows: { "0": { none: true } } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 18, over: 0 }
    },
    {
      of: { ring: [[1.8,16.7],[29.4,-0.5],[20.6,-3.4],[2.6,7]] },
      h: 8.6,
      floors: [4.6,4],
      skip: [3,1],
      face: { style: 'tudor', bay: 5, w: 1.3, surround: 'none' },
      faces: {
        "2": {
          style: 'gothic',
          n: 5,
          w: 2.75,
          h: 0.78,
          edge: 0.35,
          sillAt: 0.03,
          lights: [3,3],
          glass: '2f2d2b',
          rows: {
            "1": {
              style: 'gothic',
              n: 5,
              w: 3,
              h: 0.7,
              sillAt: 0.16,
              head: 'tudor',
              lights: [1,1],
              surround: 'arch',
              glass: '35312d'
            }
          }
        }
      },
      courses: true,
      roof: { type: 'shed', down: -119.88652694042405, rise: 1.9, over: 0.05 }
    },
    {
      of: { ring: [[29.4,-0.5],[13.3,-27.9],[10.6,-20.8],[20.6,-3.4]] },
      h: 8.6,
      floors: [4.6,4],
      skip: [3,1],
      face: { style: 'tudor', bay: 5, w: 1.3, surround: 'none' },
      faces: {
        "2": {
          style: 'gothic',
          n: 5,
          w: 2.75,
          h: 0.78,
          edge: 0.35,
          sillAt: 0.03,
          lights: [3,3],
          glass: '2f2d2b',
          rows: {
            "1": {
              style: 'gothic',
              n: 5,
              w: 3,
              h: 0.7,
              sillAt: 0.16,
              head: 'tudor',
              lights: [1,1],
              surround: 'arch',
              glass: '35312d'
            }
          }
        }
      },
      courses: true,
      roof: { type: 'shed', down: 149.9816325723909, rise: 1.9, over: 0.05 }
    },
    {
      of: { ring: [[13.3,-27.9],[-13.6,-12.1],[-7.4,-10.3],[10.6,-20.8]] },
      h: 8.6,
      floors: [4.6,4],
      skip: [3,1],
      face: { style: 'tudor', bay: 5, w: 1.3, surround: 'none' },
      faces: {
        "2": {
          style: 'gothic',
          n: 5,
          w: 2.75,
          h: 0.78,
          edge: 0.35,
          sillAt: 0.03,
          lights: [3,3],
          glass: '2f2d2b',
          rows: {
            "1": {
              style: 'gothic',
              n: 5,
              w: 3,
              h: 0.7,
              sillAt: 0.16,
              head: 'tudor',
              lights: [1,1],
              surround: 'arch',
              glass: '35312d'
            }
          }
        }
      },
      courses: true,
      roof: { type: 'shed', down: 59.97059823848534, rise: 1.9, over: 0.05 }
    },
    {
      of: { ring: [[-13.6,-12.1],[1.8,16.7],[2.6,7],[-7.4,-10.3]] },
      h: 8.6,
      floors: [4.6,4],
      skip: [3,1],
      face: { style: 'tudor', bay: 5, w: 1.3, surround: 'none' },
      faces: {
        "2": {
          style: 'gothic',
          n: 5,
          w: 2.75,
          h: 0.78,
          edge: 0.35,
          sillAt: 0.03,
          lights: [3,3],
          glass: '2f2d2b',
          rows: {
            "1": {
              style: 'gothic',
              n: 5,
              w: 3,
              h: 0.7,
              sillAt: 0.16,
              head: 'tudor',
              lights: [1,1],
              surround: 'arch',
              glass: '35312d'
            }
          }
        }
      },
      courses: true,
      roof: { type: 'shed', down: -30.256437163529274, rise: 1.9, over: 0.05 }
    },
    {
      of: 'part:0',
      h: 8.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'chalet', bay: 4, w: 1.2, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: 'part:1',
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'chalet', bay: 4, w: 1.1, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { rect: [12.09828387585346,2.6670139439850176,20.788458336298053,2,150.11347305957597] },
      h: 8.6,
      hidden: true
    },
    {
      of: { rect: [16.46586507324455,-12.600277597874628,20.068881383873894,2,59.98163257239092] },
      h: 8.6,
      hidden: true
    },
    {
      of: { rect: [1.0995556583826467,-16.415768710998023,20.838665984174707,2,-30.029401761514666] },
      h: 8.6,
      hidden: true
    },
    {
      of: { rect: [-3.263778900898434,-1.1461289744759142,19.982242116439288,2,-120.25643716352927] },
      h: 8.6,
      hidden: true
    }
  ],
  parts: [
    { t: 'buttresses', mass: 11, edges: [0], n: 5, w: 0.62, d: 0.6, h: 9.2, pinnacle: 3.4, edge0: 0.4 },
    { t: 'buttresses', mass: 12, edges: [0], n: 5, w: 0.62, d: 0.6, h: 9.2, pinnacle: 3.4, edge0: 0.4 },
    { t: 'buttresses', mass: 13, edges: [0], n: 5, w: 0.62, d: 0.6, h: 9.2, pinnacle: 3.4, edge0: 0.4 },
    { t: 'buttresses', mass: 14, edges: [0], n: 5, w: 0.62, d: 0.6, h: 9.2, pinnacle: 3.4, edge0: 0.4 },
    { t: 'buttresses', mass: 0, edges: [4,9], bay: 8.6, w: 1.3, d: 1.4, h: 13.6, pinnacle: 4 },
    { t: 'buttresses', mass: 0, edges: [7,6,10,11,8], n: 1, w: 1.2, d: 1.1, h: 13.6, pinnacle: 4 },
    { t: 'buttresses', mass: 1, edges: [0,2], bay: 8.4, w: 1.1, d: 0.8, h: 22.6, pinnacle: 3.6 },
    { t: 'buttresses', mass: 2, edges: 'all', n: 1, edge0: 0.8, w: 1.5, d: 0.7, h: 23.8, pinnacle: 5 },
    { t: 'buttresses', mass: 3, edges: 'all', n: 1, edge0: 0.3, w: 0.8, d: 0.5, h: 31.4, pinnacle: 4 },
    { t: 'buttresses', mass: 4, edges: [1,2,3,4,5], n: 1, edge0: 0.4, w: 1, d: 1, h: 22, pinnacle: 4 },
    { t: 'portal', mass: 0, edge: 9, x: 36, w: 8, h: 11.6, d: 1.2, doorW: 3, doorH: 5.6, rise: 1.6 },
    { t: 'door', mass: 0, edge: 11, w: 2.4, h: 4.4, head: 'pointed' },
    {
      t: 'dome',
      at: [-22.7176,-4.468200000000001],
      y: 31,
      r: 4.6,
      n: 8,
      deg: 83.9,
      drum: 0.4,
      rise: 1.6,
      wins: 0,
      shape: 'cone',
      finial: 'cross',
      finialH: 2.4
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
