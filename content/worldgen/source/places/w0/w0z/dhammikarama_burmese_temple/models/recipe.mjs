// Dhammikarama Burmese Temple: Dhammikarama Burmese Temple in George Town: a monastery with a gilded bell-shaped stupa, halls whose roofs rise in tiers with golden boards, a pond with three many-tiered golden pavilions, a street gate with a tiered spire and a square four-storey pagoda at the back.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dhammikarama_burmese_temple',
  title: 'Dhammikarama Burmese Temple',
  anchor: [100.31408235,5.43094649],
  heading: 27.89727103,
  description: 'Dhammikarama Burmese Temple in George Town: a monastery with a gilded bell-shaped stupa, halls whose roofs rise in tiers with golden boards, a pond with three many-tiered golden pavilions, a street gate with a tiered spire and a square four-storey pagoda at the back.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-9.55,5.22],[9.46,4.92],[9.37,-4.79],[-9.64,-4.48]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'e6e4dd',
    wall2: 'cfa784',
    trim: 'cfa23e',
    base: 'c9bda8',
    roof: 'b8683c',
    roof2: '8c3a34',
    glass: '3d3431',
    door: '98302d',
    gold: 'cfa23e'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_sandstone',
    trim: 'plaster_lime',
    base: 'stone_ashlar',
    roof: 'tile_ceramic',
    roof2: 'tile_glazed'
  },
  masses: [
    {
      of: { ring: [[11.9,-17.6],[34.1,-10.2],[38.3,-33.9],[15.5,-39.6]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 5.2, w: 1.7, h: 0.4, sillAt: 0.36, lights: [2,2] },
      cornice: 'none',
      roof: { type: 'hip', rise: 5, over: 1.3, top: 3.4 }
    },
    {
      of: { rect: [25,-25.3,11,10.6,14] },
      y: 7.7,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 3, over: 1, top: 1.5 }
    },
    {
      of: { rect: [25,-25.3,6.8,6.4,14] },
      y: 9.9,
      h: 0.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 14, rise: 2, over: 0.9, gablet: 0.6, gableColor: 'cfa23e' }
    },
    {
      of: { rect: [34.62,-22.33,6.4,4.4,100.05] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 190.05, rise: 1.7, over: 0.5 }
    },
    {
      of: { rect: [37.38,-21.84,5.2,4.4,100.05] },
      y: 4.6,
      h: 1.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 190.05, rise: 1.6, over: 0.5 }
    },
    {
      of: { ring: [[-12,-35.2],[14.2,-27.8],[14,-32.6],[-11.7,-39.9]] },
      h: 3.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.8, h: 0.72, sillAt: 0.05, glass: '4a3a33', frame: '98302d' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', rise: 1.2, over: 0.5, slot: 'roof2' }
    },
    {
      of: { ring: [[-33.5,-10.7],[-15.1,-8.3],[-12.3,-29.3],[-10.7,-44],[-27.7,-48.7]] },
      h: 5.4,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.8, h: 0.46, sillAt: 0.3, lights: [2,2] },
      cornice: 'none',
      roof: { type: 'hip', rise: 3.6, over: 1, top: 2.4, slot: 'roof2' }
    },
    {
      of: { rect: [-23.6,-18.4,12.4,11.4,9] },
      y: 7,
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 3.2, over: 1.2, top: 1.9, slot: 'roof2' }
    },
    {
      of: { rect: [-23.6,-18.4,8.6,7.8,9] },
      y: 10.2,
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 2.6, over: 1, top: 1.6, slot: 'roof2' }
    },
    {
      of: { rect: [-23.6,-18.4,5.4,4.8,9] },
      y: 13.2,
      h: 1.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 9, rise: 2.4, over: 0.8, slot: 'roof2', gableColor: 'cfa23e' }
    },
    {
      of: 'plan',
      h: 1.5,
      floors: 1,
      slot: 'base',
      color: 'b0553c',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [41,1,19,8,40] },
      h: 1,
      floors: 1,
      slot: 'base',
      color: 'd8cdbd',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [78.2,-28.6,12.4,12.4,8] },
      y: 0,
      h: 6.2,
      floors: 1,
      slot: 'wall2',
      color: 'cfa784',
      face: { style: 'arched', bay: 3.9, w: 1.7, h: 0.6, sillAt: 0.03, surround: 'arch', trim: 'c9a24a', glass: '4a332a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [78.2,-28.6,11.4,11.4,8] },
      y: 8,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      color: 'cfa784',
      face: { style: 'arched', bay: 3.9, w: 1.7, h: 0.6, sillAt: 0.03, surround: 'arch', trim: 'c9a24a', glass: '4a332a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [78.2,-28.6,8.6,8.6,8] },
      y: 14.4,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      color: 'cfa784',
      face: { style: 'arched', bay: 3.9, w: 1.7, h: 0.6, sillAt: 0.03, surround: 'arch', trim: 'c9a24a', glass: '4a332a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'cfa23e',
      at: [[23.48,8.2,-19.19,13,0.5,0.18,14],[26.52,8.2,-31.41,13,0.5,0.18,14],[31.31,8.2,-23.73,0.18,0.5,12.299999999999999,14],[18.69,8.2,-26.87,0.18,0.5,12.299999999999999,14],[24.01,10.3,-21.32,8.6,0.5,0.18,14],[25.99,10.3,-29.28,8.6,0.5,0.18,14],[29.17,10.3,-24.26,0.18,0.5,7.8999999999999995,14],[20.83,10.3,-26.34,0.18,0.5,7.8999999999999995,14],[-24.68,8.2,-11.58,14.8,0.5,0.18,9],[-22.52,8.2,-25.22,14.8,0.5,0.18,9],[-16.29,8.2,-17.24,0.18,0.5,13.5,9],[-30.91,8.2,-19.56,0.18,0.5,13.5,9],[-24.37,11.4,-13.56,10.6,0.5,0.18,9],[-22.83,11.4,-23.24,10.6,0.5,0.18,9],[-18.37,11.4,-17.57,0.18,0.5,9.5,9],[-28.83,11.4,-19.23,0.18,0.5,9.5,9]]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'cfa23e',
      faces: [
        [[-26.57,8.6,-11.76],[-22.82,8.6,-11.17],[-24.7,10.69,-11.47]],
        [[-15.88,8.6,-19.1],[-16.47,8.6,-15.35],[-16.17,10.69,-17.22]],
        [[-24.38,8.6,-25.63],[-20.63,8.6,-25.04],[-22.5,10.69,-25.33]],
        [[-30.73,8.6,-21.45],[-31.32,8.6,-17.7],[-31.03,10.69,-19.58]],
        [[-25.97,11.8,-13.69],[-22.8,11.8,-13.19],[-24.39,13.56,-13.44]],
        [[-18,11.8,-19.13],[-18.5,11.8,-15.97],[-18.25,13.56,-17.55]],
        [[-24.4,11.8,-23.61],[-21.23,11.8,-23.11],[-22.81,13.56,-23.36]],
        [[-28.7,11.8,-20.83],[-29.2,11.8,-17.67],[-28.95,13.56,-19.25]]
      ]
    },
    {
      t: 'turned',
      near: 1,
      at: [29.78,-17.61],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.2,0.22],[10.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [32.83,-29.84],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.2,0.22],[10.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [17.17,-20.76],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.2,0.22],[10.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [20.22,-32.99],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.2,0.22],[10.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [28.18,-20.28],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[10.7,0.3],[11.26,0.22],[12.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [30.16,-28.24],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[10.7,0.3],[11.26,0.22],[12.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [19.84,-22.36],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[10.7,0.3],[11.26,0.22],[12.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [21.82,-30.32],
      n: 4,
      deg: 14,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[10.7,0.3],[11.26,0.22],[12.1,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-17.37,-10.43],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.24,0.22],[10.2,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-15.21,-24.06],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.24,0.22],[10.2,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-31.99,-12.74],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.24,0.22],[10.2,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-29.83,-26.37],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[8.6,0.3],[9.24,0.22],[10.2,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-19.13,-12.73],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[11.8,0.3],[12.4,0.22],[13.3,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-17.6,-22.41],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[11.8,0.3],[12.4,0.22],[13.3,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-29.6,-14.39],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[11.8,0.3],[12.4,0.22],[13.3,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-28.07,-24.07],
      n: 4,
      deg: 9,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[11.8,0.3],[12.4,0.22],[13.3,0.03]]
    },
    { t: 'door', mass: 3, edge: 0, w: 1.6, h: 2.3, lights: [2,3], color: '4a6a66' },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,4.4],[2.3,4.4],[2.32,3.9],[3,3.8]]
    },
    {
      t: 'turned',
      near: 0,
      at: [0,0],
      n: 8,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[2.9,3.3],[4.27,2.97],[6.78,2.05],[8.14,1.19],[11.11,0.46],[14.3,0.1]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: 'd2a02f',
      layers: [[2.9,3.4],[3.47,3.4],[3.58,3.13],[4.27,3.06],[4.38,2.79],[5.18,2.65],[6.78,2.11],[7.69,1.7],[7.92,1.43],[9.97,0.75],[10.42,0.92],[11.11,0.54],[12.02,0.68],[12.7,0.24],[14.3,0.07]],
      near: 1,
      n: 12
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.4,-2.6],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,1.15],[2.03,1.03],[3,0.71],[3.52,0.41],[4.67,0.16],[5.9,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.4,-2.6],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,1.15],[2.03,1.03],[3,0.71],[3.52,0.41],[4.67,0.16],[5.9,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-7.4,2.8],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,1.15],[2.03,1.03],[3,0.71],[3.52,0.41],[4.67,0.16],[5.9,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [7.4,2.8],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,1.15],[2.03,1.03],[3,0.71],[3.52,0.41],[4.67,0.16],[5.9,0.03]]
    },
    {
      t: 'turned',
      near: 2,
      at: [-4.4,-3.4],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,0.8],[1.91,0.72],[2.66,0.5],[3.06,0.29],[3.95,0.11],[4.9,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [4.4,-3.4],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,0.8],[1.91,0.72],[2.66,0.5],[3.06,0.29],[3.95,0.11],[4.9,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [0,3.9],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[1.5,0.8],[1.91,0.72],[2.66,0.5],[3.06,0.29],[3.95,0.11],[4.9,0.02]]
    },
    {
      t: 'gate',
      at: [-3.6,4.4],
      y: 0.02,
      w: 2.6,
      h: 4.2,
      thick: 1.6,
      color: 'c98568',
      arches: [{"w":1.5,"h":3.1,"head":"ogee"}]
    },
    {
      t: 'gate',
      at: [3.6,4.4],
      y: 0.02,
      w: 2.6,
      h: 4.2,
      thick: 1.6,
      color: 'c98568',
      arches: [{"w":1.5,"h":3.1,"head":"ogee"}]
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'd8a08a',
      faces: [[[-5.2,4.1,5.25],[-2,4.1,5.25],[-3.6,5.9,5.25]],[[2,4.1,5.25],[5.2,4.1,5.25],[3.6,5.9,5.25]]]
    },
    {
      t: 'turned',
      at: [41,1],
      n: 4,
      deg: 85,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[6,3.17],[11.1,0.95],[15.9,0.03]],
      near: 0
    },
    {
      t: 'turned',
      near: 1,
      at: [41,1],
      n: 4,
      deg: 85,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[6,3.41],[6.12,3.96],[6.36,3.96],[7.02,2.77],[7.14,3.37],[7.38,3.37],[8.04,2.29],[8.16,2.79],[8.4,2.79],[9.06,1.81],[9.18,2.2],[9.42,2.2],[10.08,1.32],[10.2,1.62],[10.44,1.62],[11.1,0.84],[12.57,0.36],[13.16,0.56],[14.04,0.28],[16,0.04]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '98302d',
      at: [[41.24,1,3.75,0.42,5.2,0.42,40],[43.75,1,0.76,0.42,5.2,0.42,40],[38.25,1,1.24,0.42,5.2,0.42,40],[40.76,1,-1.75,0.42,5.2,0.42,40]],
      near: 0
    },
    { t: 'boxes', slot: 'trim', color: 'a83b2e', at: [[41,1,1,2.6,4.6,2.6,40]], near: 0 },
    {
      t: 'turned',
      at: [36.56,-2.73],
      n: 4,
      deg: 85,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[4.4,2.03],[7.6,0.61],[9.5,0.03]],
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [36.56,-2.73],
      n: 4,
      deg: 85,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[4.4,2.18],[4.52,2.53],[4.76,2.53],[5.2,1.69],[5.32,2.07],[5.56,2.07],[6,1.31],[6.12,1.6],[6.36,1.6],[6.8,0.92],[6.92,1.13],[7.16,1.13],[7.6,0.54],[8.2,0.23],[8.44,0.36],[8.8,0.18],[9.6,0.04]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '98302d',
      at: [[36.71,1,-0.97,0.42,3.6,0.42,40],[38.32,1,-2.88,0.42,3.6,0.42,40],[34.8,1,-2.58,0.42,3.6,0.42,40],[36.41,1,-4.49,0.42,3.6,0.42,40]],
      near: 1
    },
    {
      t: 'turned',
      at: [45.44,4.73],
      n: 4,
      deg: 85,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[4.4,2.03],[7.6,0.61],[9.5,0.03]],
      near: 1
    },
    {
      t: 'turned',
      near: 1,
      at: [45.44,4.73],
      n: 4,
      deg: 85,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[4.4,2.18],[4.52,2.53],[4.76,2.53],[5.2,1.69],[5.32,2.07],[5.56,2.07],[6,1.31],[6.12,1.6],[6.36,1.6],[6.8,0.92],[6.92,1.13],[7.16,1.13],[7.6,0.54],[8.2,0.23],[8.44,0.36],[8.8,0.18],[9.6,0.04]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '98302d',
      at: [[45.59,1,6.49,0.42,3.6,0.42,40],[47.2,1,4.58,0.42,3.6,0.42,40],[43.68,1,4.88,0.42,3.6,0.42,40],[45.29,1,2.97,0.42,3.6,0.42,40]],
      near: 1
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9905f',
      at: [[38.49,1.55,3.99,19,0.22,0.2,40],[38.49,1.05,3.99,19,0.14,0.2,40],[43.51,1.55,-1.99,19,0.22,0.2,40],[43.51,1.05,-1.99,19,0.14,0.2,40],[48.2,1.55,7.04,0.2,0.22,7.4,40],[48.2,1.05,7.04,0.2,0.14,7.4,40],[33.8,1.55,-5.04,0.2,0.22,7.4,40],[33.8,1.05,-5.04,0.2,0.14,7.4,40]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall',
      color: 'eeebe3',
      at: [[31.45,0.98,-1.93,0.34,1,0.34,40],[36.46,0.98,-7.9,0.34,1,0.34,40],[33.21,0.98,-0.45,0.34,1,0.34,40],[38.22,0.98,-6.42,0.34,1,0.34,40],[34.97,0.98,1.03,0.34,1,0.34,40],[39.98,0.98,-4.94,0.34,1,0.34,40],[36.73,0.98,2.51,0.34,1,0.34,40],[41.74,0.98,-3.47,0.34,1,0.34,40],[38.49,0.98,3.99,0.34,1,0.34,40],[43.51,0.98,-1.99,0.34,1,0.34,40],[40.26,0.98,5.47,0.34,1,0.34,40],[45.27,0.98,-0.51,0.34,1,0.34,40],[42.02,0.98,6.94,0.34,1,0.34,40],[47.03,0.98,0.97,0.34,1,0.34,40],[43.78,0.98,8.42,0.34,1,0.34,40],[48.79,0.98,2.45,0.34,1,0.34,40],[45.54,0.98,9.9,0.34,1,0.34,40],[50.55,0.98,3.93,0.34,1,0.34,40]]
    },
    {
      t: 'turned',
      at: [78.2,-28.6],
      n: 4,
      deg: 53,
      slot: 'wall2',
      color: 'd9b795',
      layers: [[6.1,8.77],[7.53,10.32],[8,10.32],[8.05,3.1]]
    },
    {
      t: 'turned',
      at: [78.2,-28.6],
      n: 4,
      deg: 53,
      slot: 'wall2',
      color: 'd9b795',
      layers: [[12.5,8.06],[13.93,9.9],[14.4,9.9],[14.45,2.97]]
    },
    {
      t: 'turned',
      at: [78.2,-28.6],
      n: 4,
      deg: 53,
      slot: 'wall2',
      color: 'd9b795',
      layers: [[17.7,6.08],[18.83,8.2],[19.2,8.2],[19.25,2.46]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall2',
      color: 'e0c9ae',
      at: [[77.21,8,-21.57,14.2,0.95,0.22,8],[79.19,8,-35.63,14.2,0.95,0.22,8],[85.23,8,-27.61,0.22,0.95,13.899999999999999,8],[71.17,8,-29.59,0.22,0.95,13.899999999999999,8],[77.25,14.4,-21.87,13.6,0.95,0.22,8],[79.15,14.4,-35.33,13.6,0.95,0.22,8],[84.93,14.4,-27.65,0.22,0.95,13.299999999999999,8],[71.47,14.4,-29.55,0.22,0.95,13.299999999999999,8],[77.42,19.2,-23.05,11.2,0.95,0.22,8],[78.98,19.2,-34.15,11.2,0.95,0.22,8],[83.75,19.2,-27.82,0.22,0.95,10.899999999999999,8],[72.65,19.2,-29.38,0.22,0.95,10.899999999999999,8]]
    },
    {
      t: 'turned',
      near: 2,
      at: [83.65,-21.37],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[15.3,0.7],[15.61,0.63],[16.18,0.43],[16.5,0.25],[17.17,0.1],[17.9,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [85.43,-34.05],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[15.3,0.7],[15.61,0.63],[16.18,0.43],[16.5,0.25],[17.17,0.1],[17.9,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [70.97,-23.15],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[15.3,0.7],[15.61,0.63],[16.18,0.43],[16.5,0.25],[17.17,0.1],[17.9,0.02]]
    },
    {
      t: 'turned',
      near: 2,
      at: [72.75,-35.83],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[15.3,0.7],[15.61,0.63],[16.18,0.43],[16.5,0.25],[17.17,0.1],[17.9,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [82.63,-22.73],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[20.1,0.7],[20.41,0.63],[20.98,0.43],[21.3,0.25],[21.97,0.1],[22.7,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [84.07,-33.03],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[20.1,0.7],[20.41,0.63],[20.98,0.43],[21.3,0.25],[21.97,0.1],[22.7,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [72.33,-24.17],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[20.1,0.7],[20.41,0.63],[20.98,0.43],[21.3,0.25],[21.97,0.1],[22.7,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [73.77,-34.47],
      n: 6,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[20.1,0.7],[20.41,0.63],[20.98,0.43],[21.3,0.25],[21.97,0.1],[22.7,0.02]]
    },
    { t: 'turned', at: [78.2,-28.6], slot: 'roof2', color: 'a8453f', layers: [[19.2,4],[20.6,3.9],[22,3.2],[23.2,2]] },
    {
      t: 'turned',
      near: 0,
      at: [78.2,-28.6],
      n: 8,
      slot: 'trim',
      color: 'd2a02f',
      layers: [[22.8,2],[23.59,1.8],[25.04,1.24],[25.84,0.72],[27.55,0.28],[29.4,0.06]]
    },
    {
      t: 'turned',
      at: [78.2,-28.6],
      slot: 'trim',
      color: 'd2a02f',
      layers: [[22.8,2.1],[23.13,2.1],[23.2,1.93],[23.59,1.89],[23.66,1.72],[24.12,1.64],[25.04,1.3],[25.57,1.05],[25.7,0.88],[26.89,0.46],[27.16,0.57],[27.55,0.34],[28.08,0.42],[28.48,0.15],[29.4,0.04]],
      near: 2,
      n: 12
    },
    {
      t: 'turned',
      at: [-41.03,-44.46],
      n: 8,
      slot: 'trim',
      color: 'd0a04a',
      layers: [[0,0.75],[0.7,0.55],[4.5,0.55],[5.1,0.75]]
    },
    {
      t: 'turned',
      at: [-41.97,-38.54],
      n: 8,
      slot: 'trim',
      color: 'd0a04a',
      layers: [[0,0.75],[0.7,0.55],[4.5,0.55],[5.1,0.75]]
    },
    { t: 'boxes', slot: 'trim', color: '98302d', at: [[-41.5,5,-41.5,8.6,1.3,1.8,99]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfa23e',
      at: [[-41.5,6.3,-41.5,9.2,0.35,2.2,99],[-41.5,6.65,-41.5,5.6,1.1,1.5,99]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'cfa23e',
      faces: [
        [[-41.92,6.64,-46.02],[-43.29,6.64,-37.33],[-42.79,8.3,-40.49],[-42.42,8.3,-42.86]],
        [[-42.42,8.3,-42.86],[-42.79,8.3,-40.49],[-42.61,9.6,-41.68]],
        [[-39.71,6.64,-45.67],[-41.08,6.64,-36.98],[-40.58,8.3,-40.14],[-40.21,8.3,-42.51]],
        [[-40.21,8.3,-42.51],[-40.58,8.3,-40.14],[-40.39,9.6,-41.32]]
      ]
    },
    {
      t: 'turned',
      at: [-41.5,-41.5],
      n: 4,
      deg: 144,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[7.7,2.15],[10.7,0.64],[14.7,0.03]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-41.5,-41.5],
      n: 4,
      deg: 144,
      slot: 'trim',
      color: 'cfa23e',
      layers: [[7.7,2.31],[7.82,2.69],[8.06,2.69],[8.45,1.8],[8.57,2.19],[8.81,2.19],[9.2,1.39],[9.32,1.69],[9.56,1.69],[9.95,0.98],[10.07,1.2],[10.31,1.2],[10.7,0.57],[11.93,0.25],[12.42,0.38],[13.16,0.19],[14.8,0.04]]
    },
    { t: 'wall', path: [[-38.84,-58.29],[-40.81,-45.85]], thick: 0.35, h: 1.9, slot: 'wall', color: 'e2bd52' },
    { t: 'wall', path: [[-42.19,-37.15],[-43.38,-29.65]], thick: 0.35, h: 1.9, slot: 'wall', color: 'e2bd52' }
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
