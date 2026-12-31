// National Library of China: South House of the national library, opened in 1987: low reading-room wings with blue tiled roofs and corner pavilions round courtyards, and in the middle two pale windowless-looking book towers, each with a set-back loggia and a low spreading roof. The daylight colors and the rear are from general knowledge, because the only outside photograph was taken at night.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_library_of_china',
  title: 'National Library of China',
  anchor: [116.31699,39.9415662],
  heading: 0.09792,
  description: 'South House of the national library, opened in 1987: low reading-room wings with blue tiled roofs and corner pavilions round courtyards, and in the middle two pale windowless-looking book towers, each with a set-back loggia and a low spreading roof. The daylight colors and the rear are from general knowledge, because the only outside photograph was taken at night.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -92.3,
    z: -101.1,
    step: 8,
    nx: 25,
    h: [-6,-5.6,-5.6,-5.4,-5.1,-5,-5,-5.1,-5.1,-5.4,-5.6,-5.6,-5.5,-5,-4.6,-4.6,-4.6,-4.6,-4.7,-4.7,-5.3,-5.9,-7,-8.1,-9.2,-6.1,-5.5,-5.3,-5,-4.5,-4.4,-4.5,-4.6,-4.7,-5.2,-5.6,-5.6,-5.4,-4.9,-4.5,-4.1,-4,-4.1,-4.1,-4.2,-4.8,-5.5,-6.6,-7.7,-8.9,-6.1,-5.4,-4.9,-4.4,-3.9,-3.9,-3.9,-4,-4.2,-5.1,-5.6,-5.6,-5.3,-4.6,-4,-3.5,-3.5,-3.5,-3.6,-3.7,-4.3,-5.1,-6.2,-7.3,-8.5,-6,-4.9,-4,-3.4,-2.9,-3,-3.1,-3.3,-3.7,-4.8,-5.5,-5.6,-5,-4,-3.4,-3,-3,-3,-3.1,-3.2,-3.8,-4.5,-5.5,-6.5,-7.7,-5.9,-4.5,-2.9,-2.3,-1.8,-1.9,-2.1,-2.7,-3.2,-4,-4.4,-4.5,-4.1,-3.4,-2.8,-2.4,-2.4,-2.5,-2.5,-2.8,-3.3,-3.9,-4.6,-5.6,-6.8,-5.9,-4.3,-2.8,-1.9,-1.2,-1.3,-1.5,-2.1,-2.6,-3.1,-3.3,-3.5,-3.2,-2.8,-2.2,-1.8,-1.8,-1.9,-2,-2.2,-2.8,-3.6,-4.5,-5.5,-6.6,-6,-4.3,-2.7,-1.6,-0.7,-0.8,-1,-1.6,-1.9,-2.1,-2.3,-2.4,-2,-1.7,-1.5,-1.3,-1.3,-1.4,-1.4,-1.7,-2.4,-3.3,-4.5,-5.6,-6.7,-6.4,-4.7,-3.1,-1.6,-0.6,-0.3,-0.4,-0.8,-1.1,-1.4,-1.3,-1.3,-1,-0.7,-0.7,-0.8,-0.8,-0.9,-0.9,-1.3,-1.9,-2.9,-4,-5.1,-6.3,-6.8,-5.2,-3.6,-1.9,-0.6,0.1,0.3,0.2,-0.3,-0.8,-0.5,-0.2,-0.1,0,0.3,0.2,-0.1,-0.4,-0.7,-1.1,-1.6,-2.6,-3.7,-4.7,-5.8,-7.2,-6,-4.5,-2.8,-1.3,0,0.3,0.3,0.1,-0.3,0,0.4,0.5,0.7,1.1,1.1,0.5,-0.1,-0.6,-1.1,-1.6,-2.7,-3.8,-4.8,-5.9,-7.7,-6.6,-5.1,-3.4,-1.7,-0.1,0.3,0.3,0.3,0.2,0.3,0.5,0.9,1.2,1.3,1.1,0.5,-0.1,-0.7,-1.2,-1.7,-2.8,-3.9,-5.1,-6.2,-8.2,-7,-5.3,-3.3,-1.8,-0.5,0,0.3,0.3,0.3,0.3,0.5,0.9,1.1,1.2,0.9,0.4,-0.2,-0.7,-1.2,-1.8,-2.9,-4.1,-5.6,-6.8,-8.1,-7,-5.4,-3.4,-2.1,-0.9,-0.3,0.2,0.3,0.3,0.3,0.4,0.5,0.6,0.6,0.5,0.3,-0.5,-1.3,-1.7,-2.4,-3.4,-4.6,-6.2,-7.5,-8,-6.9,-5.4,-3.6,-2.5,-1.4,-0.8,-0.4,-0.3,-0.2,-0.2,-0.3,-0.4,-0.3,-0.2,-0.1,0,-1,-1.8,-2.4,-3.1,-4.1,-5.4,-6.9,-8.1,-7.9,-6.8,-5.5,-4,-2.9,-1.9,-1.3,-0.9,-0.9,-0.8,-0.8,-1,-1.4,-1.4,-1.3,-1.2,-1.2,-1.8,-2.5,-2.9,-3.7,-4.7,-6.1,-7.6,-8.8,-7.8,-6.7,-5.6,-4.5,-3.4,-2.4,-1.8,-1.4,-1.4,-1.3,-1.3,-1.6,-2.1,-2.3,-2.4,-2.5,-2.5,-2.8,-3.2,-3.6,-4.3,-5.3,-6.7,-8.3,-9.4,-7.7,-6.6,-5.8,-4.9,-3.8,-2.9,-2.3,-1.9,-1.9,-1.8,-1.8,-2.2,-2.7,-3.2,-3.5,-3.9,-4.1,-4.1,-4.3,-4.7,-5.5,-6.5,-7.7,-9.1,-9.9,-7.6,-6.6,-6,-5.3,-4.2,-3.3,-2.8,-2.5,-2.5,-2.4,-2.4,-2.8,-3.3,-4.1,-4.7,-5.4,-5.7,-5.5,-5.6,-5.9,-6.6,-7.6,-8.7,-9.7,-10.2,-7.5,-6.5,-6,-5.3,-4.5,-3.8,-3.2,-2.9,-2.7,-2.7,-2.7,-3.3,-4,-5,-6,-6.9,-7.3,-7.1,-7,-7,-7.6,-8.3,-9,-9.8,-10.3,-7.3,-6.5,-5.9,-5.4,-4.9,-4.3,-3.7,-3.2,-2.7,-2.7,-2.9,-3.8,-4.7,-5.7,-6.7,-7.7,-8.2,-8.4,-8.3,-8.2,-8.6,-9,-9.5,-9.9,-10.4,-7,-6.4,-5.8,-5.3,-4.8,-4.3,-3.7,-3.4,-3.1,-3,-3.2,-4.1,-5.1,-6.2,-7.3,-8.4,-9,-9.5,-9.4,-9.4,-9.8,-10.1,-10.2,-10.4,-10.5,-6.9,-6.3,-5.6,-5.1,-4.8,-4.2,-3.6,-3.6,-3.6,-3.5,-3.7,-4.4,-5.2,-6.3,-7.6,-9,-9.7,-10.2,-10.1,-10.1,-10.4,-10.7,-10.7,-10.6,-10.6,-6.9,-6,-5.1,-4.8,-4.7,-4.1,-3.6,-3.6,-3.7,-4,-4.3,-4.8,-5.6,-6.6,-8,-9.6,-10.2,-10.7,-10.6,-10.6,-10.6,-10.7,-10.7,-10.5,-10.2,-6.3,-5.6,-4.8,-4.7,-4.7,-4.2,-3.8,-3.8,-3.9,-4.4,-4.9,-5.3,-6.2,-7.2,-8.5,-9.7,-10.2,-10.7,-10.7,-10.7,-10.7,-10.6,-10.4,-10.2,-9.8,-5.7,-5.2,-4.7,-4.7,-4.7,-4.5,-4.5,-4.7,-4.9,-5.1,-5.6,-6.3,-7.1,-7.9,-9,-10,-10.4,-10.8,-10.7,-10.7,-10.7,-10.4,-10,-9.9,-9.7]
  }
};

const design = {
  tone: {
    wall: 'e2dfd2',
    wall2: 'dbd4be',
    trim: 'ece8dc',
    roof: '3f6e80',
    roof2: '3f6e80',
    base: 'a9a294',
    glass: '3d4b52',
    door: '5a4a3c'
  },
  mat: {
    wall: 'concrete_panel',
    wall2: 'stone_limestone',
    trim: 'stone_limestone',
    roof: 'tile_glazed',
    roof2: 'tile_glazed',
    base: 'stone_granite'
  },
  masses: [
    {
      of: {
        ring: [[-48.3,-45.1],[-48.3,-63.3],[-32.2,-63.3],[-32.5,19],[-47.6,18.9],[-47.7,3.5],[-80,3.5],[-80,48.6],[77.4,48],[77.4,-90],[-80,-90],[-80,-45.1]],
        holes: [
          [[18.7,-71.2],[18.3,-39],[48.9,-38.6],[49,-44.1],[56.3,-44],[56.6,-70.9]],
          [[19.1,-5.1],[19,22.4],[56,22.6],[56.3,-1.9],[49.7,-2.1],[49.7,-5.1]]
        ]
      },
      h: 11,
      floors: 3,
      color: 'dbd4be',
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      courtFace: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      base: { h: 1, out: 0.12 },
      cornice: 'simple',
      corniceColor: '3f6e80',
      roof: { type: 'flat', parapet: 0.5, color: 'c4c0b2' }
    },
    {
      of: { rect: [-8,-39.5,42,21,0] },
      y: 0,
      h: 57,
      floors: 14,
      face: {
        style: 'cottage',
        n: 9,
        w: 1.7,
        h: 0.42,
        lights: [2,1],
        surround: 'none',
        edge: 2.6,
        rows: { "0": null, "1": null, "2": null, "3": null, "13": null }
      },
      faces: {
        "1": {
          style: 'cottage',
          n: 1,
          w: 1.6,
          h: 0.4,
          lights: [2,1],
          surround: 'none',
          rows: { "0": null, "1": null, "2": null, "3": null, "13": null }
        },
        "3": {
          style: 'cottage',
          n: 1,
          w: 1.6,
          h: 0.4,
          lights: [2,1],
          surround: 'none',
          rows: { "0": null, "1": null, "2": null, "3": null, "13": null }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, color: 'c4c0b2' }
    },
    {
      of: { rect: [-8,-39.5,38.4,17.4,0] },
      y: 57,
      h: 5,
      floors: 1,
      color: 'd8cfb2',
      face: { style: 'modern', bay: 2.6, w: 1.7, h: 0.74, sillAt: 0.1, lights: [1,2], glass: '4a5358' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4, over: 2.6, lift: 0.5, top: 65 }
    },
    {
      of: { rect: [-8,-4.5,42,21,0] },
      y: 0,
      h: 57,
      floors: 14,
      face: {
        style: 'cottage',
        n: 9,
        w: 1.7,
        h: 0.42,
        lights: [2,1],
        surround: 'none',
        edge: 2.6,
        rows: { "0": null, "1": null, "2": null, "3": null, "13": null }
      },
      faces: {
        "1": {
          style: 'cottage',
          n: 1,
          w: 1.6,
          h: 0.4,
          lights: [2,1],
          surround: 'none',
          rows: { "0": null, "1": null, "2": null, "3": null, "13": null }
        },
        "3": {
          style: 'cottage',
          n: 1,
          w: 1.6,
          h: 0.4,
          lights: [2,1],
          surround: 'none',
          rows: { "0": null, "1": null, "2": null, "3": null, "13": null }
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, color: 'c4c0b2' }
    },
    {
      of: { rect: [-8,-4.5,38.4,17.4,0] },
      y: 57,
      h: 5,
      floors: 1,
      color: 'd8cfb2',
      face: { style: 'modern', bay: 2.6, w: 1.7, h: 0.74, sillAt: 0.1, lights: [1,2], glass: '4a5358' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4, over: 2.6, lift: 0.5, top: 65 }
    },
    {
      of: { rect: [-9,-22,32,14.4,0] },
      h: 52,
      floors: 13,
      face: { style: 'ribbon', h: 0.42, rows: { "0": null, "1": null, "2": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, color: 'c4c0b2' }
    },
    {
      of: { rect: [73,-84.4,34,21.6,0] },
      h: 11.6,
      floors: [4.4,3.6,3.6],
      color: 'dbd4be',
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      base: { h: 1.1, out: 0.15, color: 'a9a294' },
      cornice: 'none',
      roof: { type: 'flat', color: 'c4c0b2' }
    },
    {
      of: { rect: [73,-84.4,29,16.6,0] },
      y: 11.6,
      h: 6,
      floors: [1.8,4.2],
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4.4, over: 2.4, lift: 0.6 }
    },
    {
      of: { rect: [73.6,42.2,34,21.4,0] },
      h: 11.6,
      floors: [4.4,3.6,3.6],
      color: 'dbd4be',
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      base: { h: 1.1, out: 0.15, color: 'a9a294' },
      cornice: 'none',
      roof: { type: 'flat', color: 'c4c0b2' }
    },
    {
      of: { rect: [73.6,42.2,29,16.4,0] },
      y: 11.6,
      h: 6,
      floors: [1.8,4.2],
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4.4, over: 2.4, lift: 0.6 }
    },
    {
      of: { rect: [-70,-86.6,32,17.4,0] },
      h: 11.6,
      floors: [4.4,3.6,3.6],
      color: 'dbd4be',
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      base: { h: 1.1, out: 0.15, color: 'a9a294' },
      cornice: 'none',
      roof: { type: 'flat', color: 'c4c0b2' }
    },
    {
      of: { rect: [-70,-86.6,27,12.4,0] },
      y: 11.6,
      h: 6,
      floors: [1.8,4.2],
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4.4, over: 2.4, lift: 0.6 }
    },
    {
      of: { rect: [-70,41.2,33,15,0] },
      h: 11.6,
      floors: [4.4,3.6,3.6],
      color: 'dbd4be',
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      base: { h: 1.1, out: 0.15, color: 'a9a294' },
      cornice: 'none',
      roof: { type: 'flat', color: 'c4c0b2' }
    },
    {
      of: { rect: [-70,41.2,28,10,0] },
      y: 11.6,
      h: 6,
      floors: [1.8,4.2],
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4.4, over: 2.4, lift: 0.6 }
    },
    {
      of: { rect: [67.4,-21,15.4,100,0] },
      y: 11,
      h: 5.4,
      floors: [1.2,4.2],
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 3, over: 1.4 }
    },
    {
      of: { rect: [72,-23,22,38,0] },
      h: 16.4,
      floors: 4,
      face: { style: 'modern', n: 7, w: 3.2, h: 0.66, lights: [3,1], glass: '3d4b52' },
      base: { h: 1.1 },
      cornice: 'none',
      roof: { type: 'flat', color: 'c4c0b2' }
    },
    {
      of: { rect: [68,-23,15,31,0] },
      y: 16.4,
      h: 4.6,
      floors: [1.4,3.2],
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 4.6, over: 2.4, lift: 0.6 }
    },
    {
      of: { ring: [[-15.8,48],[-15.7,56.5],[-18.2,63.6],[-50.2,63.7],[-50.2,84.7],[42.7,83],[42.7,61],[5.5,61],[0.9,48]] },
      h: 9,
      floors: 2,
      color: 'dbd4be',
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52' },
      base: { h: 1 },
      cornice: 'simple',
      corniceColor: '3f6e80',
      roof: { type: 'flat', parapet: 0.5, color: 'c4c0b2' }
    },
    {
      of: { rect: [-6,72.6,42,19,0] },
      y: 9,
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 4, over: 1.5 }
    },
    {
      of: { rect: [-6,23,40,52,0] },
      y: 11,
      h: 5,
      floors: [1.2,3.8],
      near: 1,
      face: { style: 'modern', bay: 4.2, w: 2.5, h: 0.5, lights: [3,1], glass: '3d4b52', rows: { "0": null } },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 3.4, over: 1.4 }
    }
  ],
  parts: [
    {
      t: 'prism',
      slot: 'roof',
      of: { rect: [73,-84.4,37.6,25.2,0] },
      y: 11.3,
      h: 1.7,
      inset: 1.9,
      color: '3f6e80',
      near: 1
    },
    {
      t: 'prism',
      slot: 'roof',
      of: { rect: [73.6,42.2,37.6,25,0] },
      y: 11.3,
      h: 1.7,
      inset: 1.9,
      color: '3f6e80',
      near: 1
    },
    {
      t: 'prism',
      slot: 'roof',
      of: { rect: [-70,-86.6,35.6,21,0] },
      y: 11.3,
      h: 1.7,
      inset: 1.9,
      color: '3f6e80',
      near: 1
    },
    {
      t: 'prism',
      slot: 'roof',
      of: { rect: [-70,41.2,36.6,18.6,0] },
      y: 11.3,
      h: 1.7,
      inset: 1.9,
      color: '3f6e80',
      near: 1
    },
    {
      t: 'prism',
      slot: 'roof',
      of: { rect: [72,-23,25.2,41.2,0] },
      y: 16.2,
      h: 1.5,
      inset: 1.7,
      color: '3f6e80',
      near: 1
    },
    {
      t: 'prism',
      slot: 'roof',
      of: { rect: [67.4,-21,22.6,112.2,0] },
      y: 10.9,
      h: 1.2,
      inset: 1.2,
      color: '3f6e80',
      near: 1
    },
    {
      t: 'prism',
      near: 1,
      slot: 'trim',
      of: { rect: [-8,-39.5,43.4,22.4,0] },
      y: 61.2,
      h: 0.5,
      inset: -0.7,
      color: 'e8dcb4'
    },
    {
      t: 'prism',
      near: 1,
      slot: 'trim',
      of: { rect: [-8,-4.5,43.4,22.4,0] },
      y: 61.2,
      h: 0.5,
      inset: -0.7,
      color: 'e8dcb4'
    },
    { t: 'finial', near: 2, at: [-8,65,-39.5], h: 7, kind: 'spire' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e6e1d2',
      at: [[84.6,0,-39.6,1.3,11.6,1.3,0],[84.6,0,-34.85,1.3,11.6,1.3,0],[84.6,0,-30.1,1.3,11.6,1.3,0],[84.6,0,-25.35,1.3,11.6,1.3,0],[84.6,0,-20.6,1.3,11.6,1.3,0],[84.6,0,-15.85,1.3,11.6,1.3,0],[84.6,0,-11.1,1.3,11.6,1.3,0],[84.6,0,-6.35,1.3,11.6,1.3,0]]
    },
    { t: 'boxes', near: 1, slot: 'trim', color: 'e6e1d2', at: [[84.2,11.2,-23,3.6,1.1,36.4,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: 'b0a999',
      at: [[86.4,0,-23,0.85,1,34,0],[87.2,0,-23,0.85,0.82,34,0],[88,0,-23,0.85,0.64,34,0],[88.8,0,-23,0.85,0.46,34,0],[89.6,0,-23,0.85,0.28,34,0]]
    },
    { t: 'balustrade', near: 2, mass: 0, edges: [8], y: 11.2, d: -0.4, color: 'ece8dc' }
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
