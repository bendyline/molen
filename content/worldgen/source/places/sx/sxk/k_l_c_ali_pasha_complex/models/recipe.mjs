// Kılıç Ali Pasha Complex: Kilic Ali Pasha Complex: a mosque designed by Sinan about 1580 with a large lead dome on a dark stepped block between two half domes, a row of small domes over the porch, a wide sloping lead roof on columns in front of it and one tall minaret. The tomb, the school with its ring of domed cells and the bath with its big dome stand beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'k_l_c_ali_pasha_complex',
  title: 'Kılıç Ali Pasha Complex',
  anchor: [28.9809518,41.0264179],
  heading: 132,
  description: 'Kilic Ali Pasha Complex: a mosque designed by Sinan about 1580 with a large lead dome on a dark stepped block between two half domes, a row of small domes over the porch, a wide sloping lead roof on columns in front of it and one tall minaret. The tomb, the school with its ring of domed cells and the bath with its big dome stand beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.1,
    z: -49.9,
    step: 6,
    nx: 14,
    h: [-1.4,-1.4,-1.4,-1.4,-1.3,-1.1,-1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.2,0,-1.1,-1.2,-1.2,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.2,0,0.2,-0.9,-1,-1,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,0.1,0.2,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.6,-0.5,-0.5,-0.4,-0.2,0,0.2,0.3,-0.5,-0.5,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0.1,0.3,0.4,-0.2,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,0,0.2,0.4,0.5,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0,0.1,0.3,0.4,0.6,0.1,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.1,-0.1,0,0.1,0.2,0.4,0.6,0.3,0.2,0.1,0,-0.1,-0.1,-0.1,-0.2,-0.1,0,0,0.2,0.4,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.1,-0.1,-0.1,0,0.1,0.4,0.6,0.6,0.5,0.5,0.4,0.2,0.1,0,-0.1,-0.1,-0.1,0,0.1,0.3,0.6,0.8,0.7,0.6,0.5,0.3,0.2,0.1,0,-0.1,-0.1,-0.1,0.1,0.3,0.5,0.9,0.8,0.7,0.6,0.5,0.3,0.2,0,0,-0.1,-0.2,-0.1,0.2,0.4,1,0.9,0.8,0.7,0.6,0.4,0.2,0.1,-0.1,-0.2,-0.2,-0.1,0,0.3]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'cfc7b6',
    wall2: '8f8f8b',
    trim: 'dcd6c8',
    base: 'b1a896',
    roof: '8b9095',
    roof2: '8b9095',
    glass: '3b4247',
    door: '3f5148',
    gold: 'c9a24a'
  },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_limestone',
    trim: 'stone_marble',
    base: 'stone_ashlar',
    roof: 'metal_standing_seam',
    roof2: 'metal_standing_seam'
  },
  masses: [
    {
      of: { rect: [0.9,-5.7,28,23.4,0] },
      h: 12.6,
      floors: [4.6,3.6,4.4],
      face: {
        style: 'islamic',
        bay: 3.9,
        w: 1.5,
        h: 0.44,
        sillAt: 0.26,
        lights: [2,3],
        surround: 'arch',
        rows: { "0": { head: 'flat', w: 1.3, h: 0.5 }, "1": { w: 1.2, h: 0.5 }, "2": { w: 2, h: 0.62, sillAt: 0.16 } }
      },
      courses: [2],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0.4,-18.9,8.4,3.4,0] },
      h: 10.4,
      floors: [5,5.4],
      face: { style: 'islamic', bay: 3, w: 1.5, h: 0.44, sillAt: 0.26, lights: [2,3], surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { rect: [0.8,-5.7,15.8,14.6,0] },
      y: 12.5,
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.8,-5.7,12.6,13.4,0] },
      y: 17.6,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { apse: [0.8,1.5,5.9,90] },
      y: 12.5,
      h: 1.4,
      floors: 1,
      face: { bay: 2.6, w: 0.9, h: 0.7, sillAt: 0.1, head: 'pointed', surround: 'none', lights: [1,1] },
      cornice: 'simple',
      roof: { type: 'dome', rise: 4.3, slot: 'roof2' }
    },
    {
      of: { apse: [0.8,-12.9,5.9,270] },
      y: 12.5,
      h: 1.4,
      floors: 1,
      face: { bay: 2.6, w: 0.9, h: 0.7, sillAt: 0.1, head: 'pointed', surround: 'none', lights: [1,1] },
      cornice: 'simple',
      roof: { type: 'dome', rise: 4.3, slot: 'roof2' }
    },
    {
      of: { circle: [0.8,-5.7,6.9] },
      y: 19.4,
      h: 2,
      floors: 1,
      slot: 'wall2',
      face: { bay: 1.8, w: 0.85, h: 0.74, sillAt: 0.12, head: 'round', surround: 'none', lights: [1,1] },
      cornice: 'simple',
      roof: { type: 'dome', rise: 4.6, slot: 'roof2', finial: 'crescent' }
    },
    {
      of: { rect: [0,9.4,23.8,6.6,0] },
      y: 0.02,
      h: 8.2,
      floors: 1,
      face: { bay: 4.7, w: 3.3, h: 0.62, sillAt: 0.06, head: 'pointed', lights: [1,1], surround: 'arch', glass: '3a3630' },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,9.4,24.2,6.9,0] }, y: 0.02, h: 7, hidden: true },
    {
      of: { circle: [-5.5,-36,5.3,8,22.5] },
      near: 1,
      h: 7.2,
      floors: 2,
      face: { style: 'islamic', bay: 99, w: 0.9, h: 0.44, sillAt: 0.26, lights: [2,3], surround: 'arch', n: 2 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 4, slot: 'roof2', finial: 'crescent' }
    },
    {
      of: { ring: [[14,-15.8],[49,-16.6],[49,-45.4],[14,-44.6]], holes: [[[21.6,-37.4],[21.6,-23.6],[41.4,-24],[41.4,-37.8]]] },
      h: 4.6,
      floors: 1,
      color: 'c0ab98',
      face: { style: 'islamic', bay: 4.3, w: 0.9, h: 0.4, sillAt: 0.26, lights: [2,3], surround: 'arch' },
      courtFace: { bay: 3.3, w: 2.2, h: 0.72, sillAt: 0.02, head: 'pointed', lights: [1,1], surround: 'none', glass: '3a3630' },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [38.8,14,20.2,15,0] },
      h: 7.6,
      floors: 1,
      color: 'c4b19d',
      face: { style: 'islamic', bay: 5, w: 1.5, h: 0.3, sillAt: 0.5, lights: [2,3], surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [38.8,14,7.6] },
      y: 7.5,
      h: 2,
      floors: 1,
      face: { bay: 4, w: 1, h: 0.6, sillAt: 0.2, head: 'pointed', surround: 'none', lights: [1,1] },
      cornice: 'simple',
      roof: { type: 'dome', rise: 6.2, slot: 'roof2' }
    },
    {
      of: { rect: [38.8,-0.2,20.2,13.4,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      color: 'c4b19d',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 8,
      edges: [0,1,3],
      y: 0.1,
      h: 4.6,
      depth: 5.6,
      bay: 3.2,
      r: 0.2,
      rise: 2.4,
      roofSlot: 'roof',
      beam: 0.3
    },
    {
      t: 'turned',
      at: [-9.4,9.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[8.3,2.1],[8.9,2.1],[9.782,1.764],[10.286000000000001,1.05],[10.454,0.1],[11.354000000000001,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [-4.7,9.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[8.3,2.1],[8.9,2.1],[9.782,1.764],[10.286000000000001,1.05],[10.454,0.1],[11.354000000000001,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [0,9.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[8.3,2.1],[8.9,2.1],[9.782,1.764],[10.286000000000001,1.05],[10.454,0.1],[11.354000000000001,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [4.700000000000001,9.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[8.3,2.1],[8.9,2.1],[9.782,1.764],[10.286000000000001,1.05],[10.454,0.1],[11.354000000000001,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [9.4,9.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[8.3,2.1],[8.9,2.1],[9.782,1.764],[10.286000000000001,1.05],[10.454,0.1],[11.354000000000001,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [-10.6,3.2],
      slot: 'roof2',
      color: '8b9095',
      layers: [[12.7,2.4],[13.299999999999999,2.4],[14.308,2.016],[14.883999999999999,1.2],[15.075999999999999,0.1],[15.975999999999999,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,3.2],
      slot: 'roof2',
      color: '8b9095',
      layers: [[12.7,2.4],[13.299999999999999,2.4],[14.308,2.016],[14.883999999999999,1.2],[15.075999999999999,0.1],[15.975999999999999,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [-10.6,-14.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[12.7,2.4],[13.299999999999999,2.4],[14.308,2.016],[14.883999999999999,1.2],[15.075999999999999,0.1],[15.975999999999999,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [12.2,-14.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[12.7,2.4],[13.299999999999999,2.4],[14.308,2.016],[14.883999999999999,1.2],[15.075999999999999,0.1],[15.975999999999999,0.04]],
      near: 1
    },
    {
      near: 1,
      t: 'turned',
      at: [-7,2.6],
      slot: 'roof2',
      color: '8b9095',
      layers: [[12.7,1.6],[13.299999999999999,1.6],[13.972,1.344],[14.355999999999998,0.8],[14.483999999999998,0.1],[15.383999999999999,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [8.6,2.6],
      slot: 'roof2',
      color: '8b9095',
      layers: [[12.7,1.6],[13.299999999999999,1.6],[13.972,1.344],[14.355999999999998,0.8],[14.483999999999998,0.1],[15.383999999999999,0.04]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall2',
      at: [[-8.6,12.5,-11.7,3.4,4.3,1.8,0],[-5.2,17.6,-11.4,2.6,3,2.6,0],[10.200000000000001,12.5,-11.7,3.4,4.3,1.8,0],[6.8,17.6,-11.4,2.6,3,2.6,0],[10.200000000000001,12.5,0.2999999999999998,3.4,4.3,1.8,0],[6.8,17.6,0,2.6,3,2.6,0],[-8.6,12.5,0.2999999999999998,3.4,4.3,1.8,0],[-5.2,17.6,0,2.6,3,2.6,0]]
    },
    { t: 'window', mass: 2, edge: 1, y: 0.5, w: 9, h: 4.4, head: 'round', lights: [6,2], surround: 'arch' },
    { t: 'window', mass: 2, edge: 3, y: 0.5, w: 9, h: 4.4, head: 'round', lights: [6,2], surround: 'arch' },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall2',
      at: [[7.76,19.4,-4.31,0.7,2.3,0.7,11.25],[6.7,19.4,-1.76,0.7,2.3,0.7,33.75],[4.74,19.4,0.2,0.7,2.3,0.7,56.25],[2.19,19.4,1.26,0.7,2.3,0.7,78.75],[-0.59,19.4,1.26,0.7,2.3,0.7,101.25],[-3.14,19.4,0.2,0.7,2.3,0.7,123.75],[-5.1,19.4,-1.76,0.7,2.3,0.7,146.25],[-6.16,19.4,-4.31,0.7,2.3,0.7,168.75],[-6.16,19.4,-7.09,0.7,2.3,0.7,191.25],[-5.1,19.4,-9.64,0.7,2.3,0.7,213.75],[-3.14,19.4,-11.6,0.7,2.3,0.7,236.25],[-0.59,19.4,-12.66,0.7,2.3,0.7,258.75],[2.19,19.4,-12.66,0.7,2.3,0.7,281.25],[4.74,19.4,-11.6,0.7,2.3,0.7,303.75],[6.7,19.4,-9.64,0.7,2.3,0.7,326.25],[7.76,19.4,-7.09,0.7,2.3,0.7,348.75]]
    },
    { t: 'boxes', slot: 'wall', at: [[13.1,0,8.4,3.6,12,3.6,0]] },
    {
      t: 'turned',
      at: [13.1,8.4],
      slot: 'wall',
      color: 'd2ccbd',
      layers: [[12,1.8],[13.6,1.3],[29.4,1.24],[30.8,2],[31.9,2],[31.9,1.12],[35.6,1.08]]
    },
    { t: 'turned', at: [13.1,8.4], slot: 'roof2', color: '6f757b', layers: [[35.6,1.3],[42.6,0.1],[44,0.05]] },
    { t: 'wall', path: [[-15.5,8],[-15.5,21],[14,20.4],[15,13]], h: 2.4, thick: 0.6, near: 1 },
    {
      t: 'cupola',
      near: 1,
      at: [-15,20.6],
      y: 0,
      r: 2.4,
      n: 8,
      drum: 4.2,
      rise: 1.9,
      wins: 4,
      dome: '8b9095',
      roofSlot: 'roof2',
      finial: 'crescent'
    },
    {
      t: 'turned',
      at: [18,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [18,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [22.5,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [22.5,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [27,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [27,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [31.5,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [31.5,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [36,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [36,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [40.5,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [40.5,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [45,-19.9],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [45,-41.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [17.8,-36],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [17.8,-30.7],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [17.8,-25.4],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,1.75],[5.3,1.75],[6.035,1.47],[6.455,0.875],[6.595,0.1],[7.495,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [45.2,-30.7],
      slot: 'roof2',
      color: '8b9095',
      layers: [[4.7,3.2],[5.3,3.2],[6.644,2.688],[7.412,1.6],[7.667999999999999,0.1],[8.568,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [33,2.6],
      slot: 'roof2',
      color: '8b9095',
      layers: [[5.7,2.6],[6.3,2.6],[7.3919999999999995,2.184],[8.016,1.3],[8.224,0.1],[9.124,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [38.8,0],
      slot: 'roof2',
      color: '8b9095',
      layers: [[5.7,3.2],[6.3,3.2],[7.644,2.688],[8.411999999999999,1.6],[8.668,0.1],[9.568,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [44.8,2.6],
      slot: 'roof2',
      color: '8b9095',
      layers: [[5.7,2.6],[6.3,2.6],[7.3919999999999995,2.184],[8.016,1.3],[8.224,0.1],[9.124,0.04]],
      near: 1
    },
    {
      t: 'turned',
      at: [33.4,-3.6],
      slot: 'roof2',
      color: '8b9095',
      layers: [[5.7,1.8],[6.3,1.8],[7.056,1.512],[7.4879999999999995,0.9],[7.632,0.1],[8.532,0.04]],
      near: 2
    },
    {
      t: 'turned',
      at: [44.2,-3.6],
      slot: 'roof2',
      color: '8b9095',
      layers: [[5.7,1.8],[6.3,1.8],[7.056,1.512],[7.4879999999999995,0.9],[7.632,0.1],[8.532,0.04]],
      near: 2
    },
    { t: 'chimneys', near: 1, at: [[29.6,7,11,1.2,1.2],[30,-5.6,9.6,1.1,1.1],[48,6.6,10.4,1.1,1.1]], color: 'a4674f' }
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
