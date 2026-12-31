// Église Notre-Dame de Calais: Gothic church in yellow-grey stone with a tall pinnacled crossing tower and stone spire, large windows in the transept ends, lean-to aisles and a small domed chapel at the east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eglise_notre_dame_de_calais',
  title: 'Église Notre-Dame de Calais',
  anchor: [1.85327535,50.95822185],
  heading: 63.43494882,
  description: 'Gothic church in yellow-grey stone with a tall pinnacled crossing tower and stone spire, large windows in the transept ends, lean-to aisles and a small domed chapel at the east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  deg: 17.6,
  tone: { wall: 'a99b7f', trim: 'bfb193', roof: '4d535b', base: '857a66', glass: '333c46', door: '4a382a', gold: 'b89a52' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-5.76,22.88,11,40,17.6] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.3, sillAt: 0.6, lights: [3,1] },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        dir: 107.6,
        pitch: 48,
        over: 0.3,
        color: '4d535b',
        verge: 'coped',
        gableColor: 'a99b7f',
        maxGable: 20
      }
    },
    {
      of: { rect: [-15.58,23.43,7.6,32,17.6] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.62, sillAt: 0.2, lights: [3,1] },
      cornice: 'corbel',
      roof: { type: 'shed', down: 197.6, pitch: 22, color: '4d535b' }
    },
    {
      of: { rect: [1.95,28.99,7.6,32,17.6] },
      h: 8.6,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.62, sillAt: 0.2, lights: [3,1] },
      cornice: 'corbel',
      roof: { type: 'shed', down: 17.6, pitch: 22, color: '4d535b' }
    },
    {
      of: { rect: [0.29,3.81,50,13,17.6] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.5, sillAt: 0.3, lights: [3,1] },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        dir: 17.6,
        pitch: 46,
        over: 0.3,
        color: '4d535b',
        verge: 'coped',
        gableColor: 'a99b7f',
        maxGable: 20
      }
    },
    {
      of: { rect: [6.94,-17.16,11,31,17.6] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.3, sillAt: 0.6, lights: [3,1] },
      cornice: 'corbel',
      roof: {
        type: 'gable',
        dir: 107.6,
        pitch: 48,
        over: 0.3,
        color: '4d535b',
        verge: 'coped',
        gableColor: 'a99b7f',
        maxGable: 20
      }
    },
    {
      of: { rect: [-2.1,-21.07,8.8,29,17.6] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.62, sillAt: 0.2, lights: [3,1] },
      cornice: 'corbel',
      roof: { type: 'shed', down: 197.6, pitch: 22, color: '4d535b' }
    },
    {
      of: { rect: [16.59,-15.15,8.8,29,17.6] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 6.4, w: 2.8, h: 0.62, sillAt: 0.2, lights: [3,1] },
      cornice: 'corbel',
      roof: { type: 'shed', down: 17.6, pitch: 22, color: '4d535b' }
    },
    {
      of: { circle: [13.59,-38.13,6.4,8,40.1] },
      h: 11,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.62, sillAt: 0.2, lights: [3,1] },
      cornice: 'classical',
      roof: { type: 'dome', rise: 5.4, over: 0.2, color: '7d8488', finial: 'cross' }
    },
    {
      of: { circle: [-18.26,-10.46,3.4,12,0] },
      h: 9,
      floors: 2,
      face: { style: 'slits', bay: 4 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 3.4, color: '4d535b' }
    },
    {
      of: { rect: [0.59,2.86,10.4,10.4,17.6] },
      y: 14,
      h: 24,
      floors: [9,15],
      face: { style: 'gothic', bay: 3.1, w: 1.5, h: 0.7, sillAt: 0.14, lights: [2,1], glass: '1e2227', rows: { "0": 'blank' } },
      courses: [1],
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [0.59,2.86,4.3,8,40.1] },
      y: 38,
      h: 8,
      floors: 1,
      base: false,
      face: { style: 'gothic', bay: 99, n: 1, w: 1.6, h: 0.74, sillAt: 0.12, glass: '1e2227', lights: [2,1] },
      cornice: 'corbel',
      roof: { type: 'spire', rise: 16, over: 0.15, slot: 'wall', color: 'b0a286', finial: false }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-2.86,-3.79],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[16,1.05],[39,0.9974999999999999],[39.4,1.26],[39.9,0.8400000000000001],[44,0.05]]
    },
    {
      t: 'turned',
      at: [7.25,-0.59],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[16,1.05],[39,0.9974999999999999],[39.4,1.26],[39.9,0.8400000000000001],[44,0.05]]
    },
    {
      t: 'turned',
      at: [-6.06,6.31],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[16,1.05],[39,0.9974999999999999],[39.4,1.26],[39.9,0.8400000000000001],[44,0.05]]
    },
    {
      t: 'turned',
      at: [4.04,9.51],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[16,1.05],[39,0.9974999999999999],[39.4,1.26],[39.9,0.8400000000000001],[44,0.05]]
    },
    {
      t: 'turned',
      at: [5.737229606081915,4.4927974100524],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [4.231232892952106,6.847658839379773],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [1.749570766702142,8.134030303004508],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-1.0427974100523998,8.007229606081914],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-3.397658839379772,6.501232892952108],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-4.684030303004508,4.019570766702141],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-4.557229606081915,1.2272025899476002],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-3.051232892952108,-1.1276588393797717],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-0.5695707667021416,-2.4140303030045076],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [2.2227974100524017,-2.287229606081914],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [4.577658839379775,-0.7812328929521044],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [5.864030303004507,1.7004292332978581],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[38,0.3],[39.512,0.3],[39.692,0.405],[39.908,0.255],[41.6,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [3.573193463581884,5.372082156069407],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [0.9231260002357333,6.745746655144535],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-1.9220821560694072,5.843193463581883],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-3.295746655144535,3.1931260002357336],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-2.3931934635818846,0.3479178439305932],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [0.25687399976426956,-1.0257466551445353],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [3.102082156069409,-0.12319346358188277],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [4.475746655144535,2.5268739997642693],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 1,
      layers: [[46,0.45],[48.52,0.45],[48.82,0.6075],[49.18,0.3825],[52,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [3.0682957362616623,3.6461617159511555],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [1.7865194404380143,5.168320001354644],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-0.1961617159511555,5.338295736261662],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-1.7183200013546434,4.056519440438015],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-1.8882957362616626,2.0738382840488443],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [-0.6065194404380138,0.5516799986453562],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [1.3761617159511563,0.3817042637383379],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    {
      t: 'turned',
      at: [2.8983200013546435,1.663480559561986],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[51,0.32],[52.428,0.32],[52.598,0.43200000000000005],[52.802,0.272],[54.4,0.05]],
      color: 'bfb193'
    },
    { t: 'finial', at: [0.59,2.86], y: 61.5, kind: 'cross', h: 2, near: 1 },
    {
      t: 'window',
      at: [-23.83,-3.84],
      deg: 107.6,
      y: 5,
      w: 6.6,
      h: 9,
      head: 'pointed',
      lights: [5,3],
      trim: 'bfb193',
      near: 1
    },
    {
      t: 'window',
      at: [24.41,11.46],
      deg: -72.4,
      y: 5,
      w: 6.6,
      h: 9,
      head: 'pointed',
      lights: [5,3],
      trim: 'bfb193',
      near: 1
    },
    {
      t: 'window',
      at: [-11.89,42.23],
      deg: 17.6,
      y: 5.5,
      w: 6.2,
      h: 9,
      head: 'pointed',
      lights: [5,3],
      trim: 'bfb193',
      near: 1
    },
    { t: 'door', at: [-11.93,42.32], deg: 17.6, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch', near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'bfb193',
      near: 1,
      faces: [
        [[-14.287931008611388,3,42.15284691822221],[-12.09559247268761,6.4,42.848297666948234],[-12.09559247268761,5.7,42.848297666948234],[-13.754144234647338,3,42.32217405704246]],
        [[-14.136746063236167,3,41.67625158432574],[-11.94440752731239,6.4,42.371702333051765],[-12.09559247268761,6.4,42.848297666948234],[-14.287931008611388,3,42.15284691822221]],
        [[-9.903253936763832,3,43.54374841567426],[-12.09559247268761,6.4,42.848297666948234],[-12.09559247268761,5.7,42.848297666948234],[-10.437040710727882,3,43.37442127685401]],
        [[-9.752068991388612,3,43.06715308177779],[-11.94440752731239,6.4,42.371702333051765],[-12.09559247268761,6.4,42.848297666948234],[-9.903253936763832,3,43.54374841567426]]
      ]
    },
    {
      t: 'turned',
      at: [-12.02,42.61],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[6.1000000000000005,0.28],[6.5284,0.28],[6.579400000000001,0.37800000000000006],[6.640600000000001,0.23800000000000002],[7.120000000000001,0.05]],
      color: 'bfb193'
    },
    { t: 'door', at: [24.45,11.48], deg: -72.4, w: 2, h: 3.6, head: 'pointed', surround: 'arch', near: 1 },
    {
      t: 'turned',
      at: [-21.12,-11.37],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[0,1],[18,0.95],[18.4,1.2],[18.9,0.8],[23,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-25.96,3.88],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[0,1],[18,0.95],[18.4,1.2],[18.9,0.8],[23,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [26.54,3.75],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[0,1],[18,0.95],[18.4,1.2],[18.9,0.8],[23,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [21.7,19],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[0,1],[18,0.95],[18.4,1.2],[18.9,0.8],[23,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-17.33,40.19],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[0,0.95],[18,0.9025],[18.4,1.14],[18.9,0.76],[23,0.05]],
      near: 1
    },
    {
      t: 'turned',
      at: [-6.28,43.69],
      n: 8,
      slot: 'wall',
      color: 'bfb193',
      layers: [[0,0.95],[18,0.9025],[18.4,1.14],[18.9,0.76],[23,0.05]],
      near: 1
    },
    { t: 'finial', at: [-23.54,-3.75], y: 21.6, kind: 'cross', h: 1.6, near: 1 },
    { t: 'finial', at: [24.12,11.37], y: 21.6, kind: 'cross', h: 1.6, near: 1 },
    { t: 'finial', at: [-11.74,41.75], y: 21, kind: 'cross', h: 1.6, near: 1 },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-16.11,0,11.2,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-16.11,11.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[9.43,0,19.3,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [9.43,19.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-18.08,0,17.4,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-18.08,17.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[7.47,0,25.5,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [7.47,25.5],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-20.04,0,23.59,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-20.04,23.59],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[5.5,0,31.69,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [5.5,31.69],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-22.01,0,29.79,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-22.01,29.79],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[3.54,0,37.89,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [3.54,37.89],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-23.97,0,35.98,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-23.97,35.98],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[1.57,0,44.09,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [1.57,44.09],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-8.79,0,-15.85,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-8.79,-15.85],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[19.05,0,-7.02,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [19.05,-7.02],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-6.82,0,-22.05,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-6.82,-22.05],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[21.01,0,-13.22,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [21.01,-13.22],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-4.86,0,-28.24,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-4.86,-28.24],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[22.98,0,-19.42,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [22.98,-19.42],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[-3.04,0,-33.96,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [-3.04,-33.96],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    },
    { t: 'boxes', slot: 'wall', color: 'bfb193', at: [[24.79,0,-25.13,1.4,9.6,1,17.6]], near: 1 },
    {
      t: 'turned',
      at: [24.79,-25.13],
      n: 4,
      deg: 45,
      slot: 'trim',
      near: 2,
      layers: [[9.6,0.5],[10.86,0.5],[11.01,0.675],[11.19,0.425],[12.6,0.05]],
      color: 'bfb193'
    }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
