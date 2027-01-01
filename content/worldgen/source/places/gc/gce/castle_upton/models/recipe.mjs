// Castle Upton: Castle Upton at Templepatrick: a tawny stone castle with a tall slim battlemented tower and its stair turret, a two-storey crenellated range with mullioned windows, a three-storey block under a hipped slate roof and broad creeper-covered round towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_upton',
  title: 'Castle Upton',
  anchor: [-6.0968302,54.7050959],
  heading: 24,
  description: 'Castle Upton at Templepatrick: a tawny stone castle with a tall slim battlemented tower and its stair turret, a two-storey crenellated range with mullioned windows, a three-storey block under a hipped slate roof and broad creeper-covered round towers.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.4,
    z: -28.4,
    step: 6,
    nx: 10,
    h: [-1.9,-1.5,-1.1,-0.7,-0.4,-0.2,0,0.2,0.4,0.6,-1.7,-1.3,-0.8,-0.5,-0.1,0.1,0.4,0.6,0.7,0.9,-1.5,-1.1,-0.6,-0.3,0.1,0.4,0.7,0.9,1,1.1,-1.3,-0.8,-0.4,-0.1,0.3,0.6,0.9,1.1,1.2,1.4,-1,-0.6,-0.2,0.1,0.5,0.8,1.1,1.3,1.5,1.6,-0.8,-0.4,0,0.3,0.7,1,1.3,1.5,1.7,1.8,-0.6,-0.2,0.1,0.5,0.9,1.2,1.4,1.6,1.8,1.9,-0.4,-0.1,0.2,0.6,0.9,1.2,1.5,1.8,1.9,2,-0.2,0,0.3,0.7,1,1.3,1.6,1.8,1.9,2]
  }
};

const design = {
  front: 11,
  tone: { wall: 'a2967c', trim: 'c5bda8', base: '726a58', roof: '4a4e57', glass: '303a42', door: 'd8d4c8' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[-4.3,1.7],[2.1327999999999996,7.4104],[7.7768,1.0524000000000004],[-0.6479999999999997,-2.4139999999999997]]
      },
      h: 9.4,
      floors: 2,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    },
    {
      of: {
        ring: [[1.6679999999999997,7.934],[8.250399999999999,13.777199999999999],[14.2264,7.045199999999999],[7.644,1.202]]
      },
      y: 0.02,
      h: 11.7,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c5bda8', frame: 'e8e6de' },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.35 }
    },
    {
      of: { ring: [[9.196800000000003,13.0124],[21,3],[23,2.2],[23.4,2.6],[17,9]] },
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c5bda8', frame: 'e8e6de' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    },
    {
      of: { ring: [[13.9,-1.8],[21.7,-10.7],[31,-7.1],[23.4,2.6]] },
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c5bda8', frame: 'e8e6de' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 33, dir: -49, over: 0.2, verge: 'coped' }
    },
    {
      of: { ring: [[21.7,-10.7],[20.8,-13.1],[13,-19.4],[21.1,-14.2],[27.4,-12],[31,-7.1]] },
      h: 6.5,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c5bda8', frame: 'e8e6de' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    },
    {
      of: { ring: [[-1.4,-6.1],[10.7,-19.6],[12,-19.4],[2.9,-8.4],[2,-3.1]] },
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 0.58, lights: [3,4], surround: 'hood', trim: 'c5bda8', frame: 'e8e6de' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    },
    {
      of: { circle: [-5.8,-1.2,3.5,8,64.09548170051127] },
      y: 0.02,
      h: 16.2,
      floors: 4,
      face: 'blank',
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.95, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    },
    {
      of: { circle: [-3.35,-0.05,1,10,0] },
      y: 0.02,
      h: 18.3,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.45, gap: 0.35, h: 0.45 } }
    },
    {
      of: { circle: [21,4.8,4.2,20,0] },
      y: 0.02,
      h: 10.4,
      floors: 3,
      face: 'blank',
      base: { h: 1.2, out: 0.35 },
      cornice: 'simple',
      roof: { type: 'cone', rise: 1.6, over: 0.15 }
    },
    {
      of: { circle: [25,-12.6,3.2,16,0] },
      y: 0.02,
      h: 11.5,
      floors: 4,
      face: { style: 'slits', bay: 4.2, w: 0.8, h: 0.42 },
      courses: [3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    },
    {
      of: { circle: [11.8,-21.8,2.4,14,0] },
      y: 0.02,
      h: 9.5,
      floors: 3,
      face: { style: 'slits', bay: 4.2, w: 0.8, h: 0.42 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.85, gap: 0.65, h: 0.65 } }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-3.0549599999999995,2.8587200000000004],
      deg: 41.595481700511264,
      y: 4.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0',
      near: 1
    },
    {
      t: 'box',
      at: [-3.1080799999999997,6.58,2.9185600000000003],
      size: [1.7,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [-1.0353599999999994,4.65152],
      deg: 41.595481700511264,
      y: 4.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0',
      near: 1
    },
    {
      t: 'box',
      at: [-1.0884799999999994,6.58,4.71136],
      size: [1.7,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [0.9842399999999997,6.44432],
      deg: 41.595481700511264,
      y: 4.2,
      w: 1.25,
      h: 2.3,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0',
      near: 1
    },
    {
      t: 'box',
      at: [0.9311199999999997,6.58,6.504160000000001],
      size: [1.7,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [-3.0549599999999995,2.8587200000000004],
      deg: 41.595481700511264,
      y: 0.9,
      w: 1.1,
      h: 1.8,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0',
      near: 1
    },
    {
      t: 'box',
      at: [-3.1080799999999997,2.7800000000000002,2.9185600000000003],
      size: [1.55,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [0.9842399999999997,6.44432],
      deg: 41.595481700511264,
      y: 0.9,
      w: 1.1,
      h: 1.8,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0',
      near: 1
    },
    {
      t: 'box',
      at: [0.9311199999999997,2.7800000000000002,6.504160000000001],
      size: [1.55,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'door',
      at: [-1.0353599999999994,4.65152],
      deg: 41.595481700511264,
      y: 0,
      w: 1.3,
      h: 2.6,
      head: 'pointed',
      color: 'd8d4c8',
      near: 1
    },
    {
      t: 'window',
      at: [3.586239999999999,9.69032],
      deg: 41.595481700511264,
      y: 1,
      w: 1.4,
      h: 2.2,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0'
    },
    {
      t: 'box',
      at: [3.5331199999999994,3.2800000000000002,9.75016],
      size: [1.8499999999999999,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [3.586239999999999,9.69032],
      deg: 41.595481700511264,
      y: 5,
      w: 1.4,
      h: 2.3,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0'
    },
    {
      t: 'box',
      at: [3.5331199999999994,7.38,9.75016],
      size: [1.8499999999999999,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [6.2042399999999995,12.01432],
      deg: 41.595481700511264,
      y: 1,
      w: 1.4,
      h: 2.2,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0'
    },
    {
      t: 'box',
      at: [6.15112,3.2800000000000002,12.07416],
      size: [1.8499999999999999,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [6.2042399999999995,12.01432],
      deg: 41.595481700511264,
      y: 5,
      w: 1.4,
      h: 2.3,
      head: 'flat',
      lights: [2,3],
      frame: 'ece9e0'
    },
    {
      t: 'box',
      at: [6.15112,7.38,12.07416],
      size: [1.8499999999999999,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    {
      t: 'window',
      at: [4.85784,10.81912],
      deg: 41.595481700511264,
      y: 8.9,
      w: 2.1,
      h: 1.7,
      head: 'flat',
      lights: [4,2],
      frame: 'ece9e0'
    },
    {
      t: 'box',
      at: [4.8047200000000005,10.68,10.87896],
      size: [2.5500000000000003,0.16,0.24],
      deg: 41.595481700511264,
      color: 'c5bda8',
      near: 2
    },
    { t: 'ivy', path: [[1.1860000000000002,7.573],[2.6072000000000006,8.8346]], w: 2.6, h: 7.6, seed: 3 },
    { t: 'ivy', path: [[7.319599999999999,13.0178],[8.516400000000003,14.0802]], w: 2.4, h: 6.8, seed: 5 },
    { t: 'ivy', path: [[-4.37968,1.78976],[1.6043200000000002,7.1017600000000005]], w: 8, h: 2.2, seed: 8, thick: 0.35 },
    {
      t: 'ivy',
      path: [[18.967188133137093,8.623163077079154],[21.45260824594894,9.106279806944624]],
      w: 3,
      h: 9.6,
      seed: 11
    },
    {
      t: 'ivy',
      path: [[21.45260824594894,9.106279806944624],[23.783270349942715,8.116972438705174]],
      w: 3,
      h: 7.8,
      seed: 12
    },
    {
      t: 'ivy',
      path: [[23.783270349942715,8.116972438705174],[25.162263143412922,5.993509750687606]],
      w: 3,
      h: 9.6,
      seed: 13
    },
    {
      t: 'ivy',
      path: [[25.162263143412922,5.993509750687606],[25.118074715558016,3.461956414356478]],
      w: 3,
      h: 7.8,
      seed: 14
    },
    {
      t: 'window',
      at: [-8.079964052779607,-3.625075033485106],
      deg: 131.59548170051127,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-8.478284396675642,-3.1763647665660786],
      deg: 131.59548170051127,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-8.079964052779607,-3.625075033485106],
      deg: 131.59548170051127,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-8.478284396675642,-3.1763647665660786],
      deg: 131.59548170051127,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-9.126965043645535,-1.302608958481488],
      deg: 86.59548170051127,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-9.09133398737251,-0.7036678697015745],
      deg: 86.59548170051127,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-9.126965043645535,-1.302608958481488],
      deg: 86.59548170051127,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-9.09133398737251,-0.7036678697015745],
      deg: 86.59548170051127,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-8.225075033485105,1.0799640527796075],
      deg: 41.595481700511264,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-7.776364766566079,1.4782843966756423],
      deg: 41.595481700511264,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-8.225075033485105,1.0799640527796075],
      deg: 41.595481700511264,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-7.776364766566079,1.4782843966756423],
      deg: 41.595481700511264,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-5.902608958481488,2.126965043645536],
      deg: -3.4045182994887333,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-5.303667869701575,2.09133398737251],
      deg: -3.4045182994887333,
      y: 12.6,
      w: 0.42,
      h: 1.5,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-5.902608958481488,2.126965043645536],
      deg: -3.4045182994887333,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'window',
      at: [-5.303667869701575,2.09133398737251],
      deg: -3.4045182994887333,
      y: 8.4,
      w: 0.42,
      h: 1.6,
      head: 'flat',
      lights: [1,3],
      frame: 'c5bda8',
      near: 1
    },
    {
      t: 'chimneys',
      at: [[6.126,4.268000000000001,16.2,2.2,0.8,41],[11.072000000000001,9.995999999999999,15.8,2.2,0.8,41],[18.4,-5,15.5,2.6,0.8,-49],[24.6,-4,14,2,0.8,-49],[21,5.2,13.6,1.5,0.9,41]],
      pots: 4,
      color: '918874'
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
