// Fort George, Highland: An eighteenth-century artillery fort on a spit in the Moray Firth. A grass-topped rampart with large pointed bastions encloses straight rows of stone barracks, and a ravelin covers the landward gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_george_highland',
  title: 'Fort George, Highland',
  anchor: [-4.0708873,57.58364],
  heading: 70,
  description: 'An eighteenth-century artillery fort on a spit in the Moray Firth. A grass-topped rampart with large pointed bastions encloses straight rows of stone barracks, and a ravelin covers the landward gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[50.93,38.33],[50.05,81.45],[-2.19,80.83],[-2.32,98.5],[65.87,99.3],[65.99,22.69],[-2.35,21.83],[-2.48,38.14]]
    },
    {
      ring: [[-82.31,96.47],[-13.16,96.94],[-13.12,80.93],[-66.13,80.55],[-65.79,38.44],[-13.29,38.8],[-13.11,20.98],[-81.75,20.53]]
    },
    { ring: [[66.09,9.78],[66.27,-17.4],[45.87,-17.51],[45.74,-14.32],[-1.56,-14.5],[-1.76,9.45]] },
    { ring: [[-14.54,10.42],[-14.54,-15.31],[-62.95,-15.21],[-62.93,-18.09],[-82.37,-18.02],[-82.25,10.64]] },
    { ring: [[35.86,124.65],[35.88,112.91],[0.28,112.9],[0.26,124.65]] }
  ],
  parts: [],
  ground: {
    x: -153.8,
    z: -273.2,
    step: 25,
    nx: 13,
    h: [-5.6,-4.5,-3.3,-2.4,-2.1,-2.1,-2.1,-2.1,-2.2,-2.6,-3.1,-3.7,-4.2,-5.7,-4.7,-3.5,-2.6,-2.2,-2.1,-2.1,-2.1,-2.3,-2.7,-3.3,-3.8,-4.3,-4.2,-3.7,-3,-2.5,-2.2,-2.1,-2.1,-2.2,-2.3,-2.8,-3.3,-3.9,-4.4,-4.2,-3.6,-2.8,-2.2,-2.1,-2.1,-2.1,-2.1,-2.3,-2.6,-3.1,-3.7,-4.3,-4.3,-3.2,-2.4,-2,-2.1,-2.1,-2.1,-2.1,-2.2,-2.5,-2.9,-3.5,-4.1,-4.2,-2.3,-1.8,-1.6,-1.9,-1.9,-1.9,-1.9,-2,-2.3,-2.6,-3.2,-3.9,-3.5,-1.8,-1.2,-1.1,-1.4,-1.6,-1.5,-1.7,-1.8,-2.1,-2.5,-3.1,-3.9,-2.8,-1.7,-0.8,-0.8,-1.1,-1.1,-1.2,-1.4,-1.7,-2.1,-2.5,-3.1,-3.9,-2.7,-1.4,-0.7,-0.8,-0.9,-0.7,-0.8,-1.2,-1.7,-2.2,-2.5,-3.2,-3.9,-5.5,-1.4,-0.9,-1,-1,-0.6,-0.6,-1.1,-1.7,-2.3,-2.8,-3.3,-3.9,-3.4,-1.8,-0.9,-0.8,-0.8,-0.5,-0.4,-0.7,-1.5,-2.2,-2.9,-3.4,-4.1,-6.2,-1.9,-0.9,-0.5,-0.5,-0.2,0,-0.3,-0.9,-1.9,-2.8,-3.4,-4.2,-5.8,-1.1,-0.6,-0.4,-0.3,0.1,0.2,0.1,-0.6,-1.7,-2.7,-3.6,-4.3,-5.4,-1,-0.2,-0.1,-0.2,-0.1,0.2,0.2,-0.5,-1.7,-2.9,-3.8,-4.5,-6.8,-3.2,-1.4,-0.8,-0.5,-0.4,-0.2,-0.1,-0.8,-2,-3.2,-4,-4.7,-7.2,-5.1,-4,-3.3,-1.8,-1,-0.7,-0.7,-1.4,-2.5,-3.6,-4.3,-5,-8.2,-6.6,-5.3,-4.7,-3.3,-1.9,-1.2,-1.2,-1.9,-2.9,-3.8,-4.7,-5.2,-8.2,-7.1,-4.9,-4.5,-3.5,-2.5,-1.8,-1.8,-2.4,-3.3,-4.1,-4.6,-6.2,-8.2,-7.3,-5.4,-4.6,-3.8,-3,-2.5,-2.5,-2.9,-3.6,-4.4,-4.8,-5.1,-8.2,-7.5,-6.2,-4.4,-4.2,-3.6,-3.3,-3.3,-3.5,-4,-4.7,-5,-5.1,-14.1,-9.8,-6.4,-5.6,-4.8,-4.1,-3.7,-3.7,-4,-4.4,-5,-5.1,-5.1,-14.3,-7.8,-6.5,-5.1,-4.9,-4.5,-4.2,-4,-4.1,-4.8,-5.1,-5.3,-6.1,-14.4,-14.4,-6.9,-5.8,-5.4,-4.9,-4.5,-4.5,-4.4,-5.1,-6,-6.2,-7.1,-14.6,-14.6,-7.7,-6.5,-5.4,-5.7,-5.5,-5.3,-5.1,-6.2,-6.2,-7.1,-8.6,-14.8,-14.7,-14,-7.8,-6.5,-6.3,-6.4,-6.1,-6.2,-6.2,-6.6,-7.1,-13.8]
  }
};

const design = {
  front: 0,
  bury: 4,
  tone: {
    wall: 'a88a74',
    trim: 'b8a38c',
    roof: '5a6068',
    roof2: '7f8f58',
    base: '8f7865',
    glass: '333a40',
    door: '4b3a2c',
    wall2: '9d8570'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_ashlar',
    trim: 'stone_sandstone',
    roof: 'slate',
    roof2: 'gravel',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: {
        ring: [[-7,-112],[74,-112],[74,108],[58,132],[32,258],[-7,290],[-7,322],[33.18415922791512,293.61284184529586],[48.24897504331376,282.0245219872969],[82.31451852633465,136.0293356314931],[103.73435460016866,139.754524513899],[130.31617026218666,91.21381765282266],[121.09644100349361,38.20037441533759],[91.10438582223449,31.427974858279086],[93.88448831642529,-118.69755982802407],[120.6545654446157,-121.56578237747303],[136.54128234524998,-187.76043613011586],[68.12893063121646,-169.68924888489946],[59.46749950374876,-132.15638066587275],[-7,-134]]
      },
      h: 7.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "1": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "2": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "3": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "4": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] }
      },
      skip: [5,19],
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '7f8f58' }
    },
    {
      of: {
        ring: [[-7,-134],[-70.22356656313215,-133.08445152769968],[-77.88708126685418,-173.31790372224035],[-149.70522596182366,-197.68477424374785],[-133.98005334130244,-130.85279060653266],[-114.51957971218808,-123.06860115488692],[-112.98217324770586,-108.4632397423058],[-106.27065738173117,29.602229500601887],[-125.6374283112672,34.44392223298589],[-129.11106314578277,85.39056647254728],[-105.37157235330584,134],[-91.70789239381956,134],[-62.3448470480408,276.9001540161233],[-26.57197345277737,305.3080242241266],[-7,322],[-7,290],[-44,258],[-68,132],[-90,108],[-92,-112],[-7,-112]]
      },
      h: 7.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      faces: {
        "15": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "16": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "17": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "18": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] },
        "19": { style: 'arched', bay: 7.4, w: 3, h: 0.6, surround: 'none', sillAt: 0.02, lights: [1,1] }
      },
      skip: [14,20],
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', color: '7f8f58' }
    },
    {
      of: 'plan',
      h: 9.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        rows: { "0": { head: 'round', w: 2.3, h: 0.76, sillAt: 0.02, surround: 'arch', lights: [1,1], glass: '2b2b2c' } }
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: 'plan:1',
      h: 9.6,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.1,
        h: 0.54,
        rows: { "0": { head: 'round', w: 2.3, h: 0.76, sillAt: 0.02, surround: 'arch', lights: [1,1], glass: '2b2b2c' } }
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: 'plan:2',
      h: 9.4,
      floors: 3,
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.54 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.2 }
    },
    {
      of: 'plan:3',
      h: 9.4,
      floors: 3,
      face: { style: 'georgian', bay: 4, w: 1.1, h: 0.54 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.2 }
    },
    {
      of: { rect: [5.4,30.1,15.4,17.8,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [58.4,30.1,16.4,17.8,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [5.4,89.8,15.4,18.8,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [58.4,89.8,16.4,18.8,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [-20.6,29.9,15.4,18.9,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [-74,29.9,16.6,18.9,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [-20.6,88.7,15.4,17.2,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    {
      of: { rect: [-74,88.7,16.6,17.2,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.52 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.2 }
    },
    { of: 'plan:4', h: 5.4, floors: 1, face: { style: 'georgian', bay: 5 }, roof: { type: 'hip', pitch: 32, over: 0.2 } },
    {
      of: { rect: [-7,264,12,20,0] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[-54,-204],[-5,-268],[43,-203],[-5,-195]] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', slot: 'roof2', parapet: 0.8, thick: 1.4, coping: '8d9a66' }
    },
    { of: { rect: [32,30.1,52,0.1,0] }, h: 10, hidden: true },
    { of: { rect: [32,89.8,52,0.1,0] }, h: 10, hidden: true },
    { of: { rect: [-47,29.9,52,0.1,0] }, h: 10, hidden: true },
    { of: { rect: [-47,88.7,52,0.1,0] }, h: 10, hidden: true },
    { of: { rect: [32,-3,58,0.1,0] }, h: 10, hidden: true },
    { of: { rect: [-48,-2.6,58,0.1,0] }, h: 10, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      closed: true,
      path: [[119.4428728493409,-122.94454329658595],[134.49672184269642,-185.66891410223388],[69.38701692452722,-168.47012412384956],[60.65303532437403,-130.62287052318572],[-6.963475145724318,-132.5011069251329],[-71.46137372817526,-131.56635477176403],[-79.19699242395686,-172.1783529246174],[-147.62553468429002,-195.39517976294474],[-132.69861333959477,-131.95576404798996],[-113.1225269167192,-124.12532947883972],[-111.4859932660546,-108.57825979752599],[-104.7126593713602,30.75889460761577],[-124.21512224456708,35.63451032591748],[-127.5872639002579,85.09258794271572],[-104.43480684902602,132.5],[-90.48477259514394,132.5],[-60.98523696631777,276.064406726954],[-25.592264855753648,304.17059046181373],[-7.446337573082187,321.10678925897383],[32.28755367907616,292.4100900213039],[46.90990896260367,281.16212441859045],[81.17569312783436,134.30876371045886],[102.93413575727537,138.09284068949208],[128.7484194917181,90.95371387007495],[119.79006078845927,39.44315132633668],[89.58201743175567,32.62198024579071],[92.40924082004844,-120.04808272201892]],
      thick: 7,
      y: 7.35,
      h: 1.5,
      slot: 'roof2',
      color: '74864e',
      top: '7f8f58'
    },
    { t: 'fins', mass: 17, edges: [0,2], y: 3, h: 14.2, w: 1.9, d: 0.55, bay: 6.4, slot: 'wall', color: 'a08069' },
    { t: 'fins', mass: 18, edges: [0,2], y: 3, h: 14.2, w: 1.9, d: 0.55, bay: 6.4, slot: 'wall', color: 'a08069' },
    { t: 'fins', mass: 19, edges: [0,2], y: 3, h: 14.2, w: 1.9, d: 0.55, bay: 6.4, slot: 'wall', color: 'a08069' },
    { t: 'fins', mass: 20, edges: [0,2], y: 3, h: 14.2, w: 1.9, d: 0.55, bay: 6.4, slot: 'wall', color: 'a08069' },
    { t: 'fins', mass: 21, edges: [0,2], y: 3, h: 15.8, w: 1.9, d: 0.55, bay: 6.4, slot: 'wall', color: 'a08069' },
    { t: 'fins', mass: 22, edges: [0,2], y: 3, h: 15.8, w: 1.9, d: 0.55, bay: 6.4, slot: 'wall', color: 'a08069' },
    {
      t: 'gate',
      at: [-7,-128],
      w: 15,
      h: 10.4,
      thick: 15,
      deg: 180,
      arches: [{"w":3.6,"h":5.4}],
      slot: 'wall2',
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, rise: 2.6, over: 0.2, maxGable: 20 }
    },
    { t: 'box', at: [-6,4.2,-166], size: [7,1,62], slot: 'wall2', deg: 0 },
    { t: 'boxes', slot: 'trim', at: [[-9.3,5.2,-166,0.4,1,62,0],[-2.7,5.2,-166,0.4,1,62,0]] },
    { t: 'box', at: [-6,-4,-150], size: [6,8.2,2], slot: 'wall2', deg: 0 },
    { t: 'box', at: [-6,-4,-166], size: [6,8.2,2], slot: 'wall2', deg: 0 },
    { t: 'box', at: [-6,-4,-182], size: [6,8.2,2], slot: 'wall2', deg: 0 },
    {
      t: 'tower',
      at: [-7,251.6],
      w: 6,
      h: 13.6,
      stages: 2,
      top: 'crenel',
      parapet: 1.4,
      belfry: { n: 1, w: 1.1, h: 0.5 }
    },
    {
      t: 'turret',
      at: [131,-181],
      w: 2.6,
      y: 6.4,
      h: 3.2,
      stages: 1,
      topH: 1.6,
      slits: false,
      topColor: '8f7865',
      topSlot: 'wall2'
    },
    {
      t: 'turret',
      at: [-144,-191],
      w: 2.6,
      y: 6.4,
      h: 3.2,
      stages: 1,
      topH: 1.6,
      slits: false,
      topColor: '8f7865',
      topSlot: 'wall2'
    },
    {
      t: 'turret',
      at: [128,91],
      w: 2.6,
      y: 6.4,
      h: 3.2,
      stages: 1,
      topH: 1.6,
      slits: false,
      topColor: '8f7865',
      topSlot: 'wall2'
    },
    {
      t: 'turret',
      at: [-127,85],
      w: 2.6,
      y: 6.4,
      h: 3.2,
      stages: 1,
      topH: 1.6,
      slits: false,
      topColor: '8f7865',
      topSlot: 'wall2'
    },
    {
      t: 'turret',
      at: [-7,320],
      w: 2.6,
      y: 6.4,
      h: 3.2,
      stages: 1,
      topH: 1.6,
      slits: false,
      topColor: '8f7865',
      topSlot: 'wall2'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
