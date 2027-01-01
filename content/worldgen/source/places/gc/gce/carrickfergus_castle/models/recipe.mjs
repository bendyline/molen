// Carrickfergus Castle: Norman castle begun in 1177 on a rock at the edge of Belfast Lough. A square battlemented keep about 27 m high with raised corner turrets rises over a long angular curtain wall, and two round gate towers guard the landward end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carrickfergus_castle',
  title: 'Carrickfergus Castle',
  anchor: [-5.8062789,54.7134258],
  heading: 162,
  description: 'Norman castle begun in 1177 on a rock at the edge of Belfast Lough. A square battlemented keep about 27 m high with raised corner turrets rises over a long angular curtain wall, and two round gate towers guard the landward end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.44,57.39],[8.13,56.12],[9.14,54.09],[9.4,51.63],[8.84,50],[15.41,39.81],[17.44,40.28],[18.02,36.84],[16.04,35.66],[15.84,31.24],[15.21,27.04],[16.83,24.86],[17.36,22.66],[15.35,17.66],[13.17,17.14],[13.7,14.41],[15.89,7.67],[15.48,6.09],[20.91,-5.01],[22.06,-4.09],[23.56,-7.6],[22.03,-8.46],[22.83,-10.37],[20.54,-11.12],[21.45,-13.37],[20.58,-13.47],[21.32,-15.76],[22.3,-15.44],[27.08,-25.68],[28.82,-34.37],[27.31,-38.66],[25.15,-42.62],[21.73,-47.73],[20.56,-51.37],[14.91,-56.3],[11.57,-57.74],[7.69,-58.1],[4.6,-56.93],[2.13,-57.18],[-4.96,-50.42],[-7.19,-49.69],[-8.6,-48.7],[-9.68,-47.6],[-11.18,-44.09],[-12.32,-42.83],[-12.86,-41.74],[-12.79,-40.26],[-24.62,-25.06],[-30.09,-4.36],[-29.7,17.35],[-26.49,23.65],[-18.63,45.25],[-20.3,47.61],[-20.73,50.01],[-20.65,52.57],[-18.94,55.12],[-17.84,56.21],[-15.06,57.11],[-11.56,56.98],[-9.72,55.77],[-8.8,54.07],[-7.27,54.38],[-5.58,54.21],[-4.86,55.89],[-2.02,57.72],[0.34,58.85],[4.49,58.38]],
      holes: [
        [[4.73,-46.18],[-5.09,-24.34],[-9.52,-26.33],[-4.07,-40.33],[-3.2,-40.77],[2.28,-52.6],[0.8,-54.16],[-2.94,-50.49],[-3.9,-48.08],[-5.76,-47.96],[-6.85,-47.41],[-7.77,-46.25],[-7.59,-44.57],[-7.03,-42.93],[-9.47,-41],[-10.22,-39.25],[-12.23,-38.63],[-12.05,-36.4],[-20.04,-25.75],[-22.26,-23.39],[-28.12,-3.72],[-28.11,11.89],[-15.6,6.88],[-3.64,36.52],[-5.05,44.76],[-3.15,45.02],[1.39,24.37],[9.15,26.17],[3.36,47.86],[5.23,48.83],[9.79,39.25],[9.52,38.43],[10.36,33.63],[11.6,33.67],[10.84,25.44],[11.8,23.03],[8.92,17.94],[11.45,6.78],[11.01,4.83],[13.16,0.45],[-4.91,-7.6],[1.89,-24.62],[3.91,-23.6],[5.9,-28.03],[8.86,-26.52],[9.98,-28.88],[14.7,-26.07],[13.73,-24.21],[19.54,-20.87],[24.07,-34.28],[21.84,-40.81]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -34.9,
    z: -62.9,
    step: 6,
    nx: 13,
    h: [-3.4,-3.3,-3.3,-3.3,-3.2,-3.2,-2.9,-2.7,-2.5,-2.2,-2.5,-3.1,-3.1,-3.1,-3,-3,-3,-3.1,-3.1,-2.6,-2.1,-2.2,-2.1,-2.4,-2.8,-3.1,-2.8,-2.7,-2.7,-2.8,-3,-2.9,-2.4,-2.1,-2.1,-2.1,-2.1,-2.5,-3,-2.6,-2.5,-2.5,-2.5,-2.6,-2.5,-2.2,-2.1,-2.1,-2.1,-2.1,-2.4,-2.9,-2.3,-2.3,-2.3,-2.1,-2,-2.1,-2.1,-1.8,-1.7,-2,-2.1,-2.2,-2.4,-1.7,-2,-2,-1.7,-1.6,-1.7,-1.7,-1.4,-1.4,-1.9,-2.1,-2.1,-2.1,-0.8,-1.4,-1.5,-1.3,-1.2,-1.2,-1.3,-1.2,-1.4,-1.8,-2,-2.1,-2.1,-0.6,-1,-1.2,-1.2,-1.2,-1.1,-1,-1.1,-1.2,-1.4,-1.5,-1.7,-1.8,-0.6,-0.5,-0.7,-0.8,-1,-1,-0.6,-0.5,-0.7,-0.9,-1,-1.2,-1.4,-0.6,-0.2,-0.1,-0.3,-0.5,-0.5,-0.2,-0.1,-0.1,-0.3,-0.5,-0.9,-1.1,-1,-0.5,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.8,-1.2,-1,-0.5,-0.1,-0.1,0,0.2,0.2,0.1,-0.1,-0.1,-0.2,-0.5,-0.8,-0.9,-0.3,-0.1,-0.1,0.2,0.7,0.7,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.7,-0.1,-0.1,-0.1,0.4,0.8,0.8,0.8,0.8,0.7,0.5,0.4,0.2,-0.5,-0.1,-0.1,0.1,0.5,0.8,0.8,1,1.3,1.2,1.1,0.9,0.7,-0.7,-0.3,-0.1,0.2,0.7,1,1.2,1.4,1.8,1.8,1.6,1.4,1.2,-1.1,-0.5,-0.1,0.4,0.8,1.4,1.8,1.8,1.8,1.6,1.6,1.8,1.6,-1,-0.5,0,0.5,1,1.6,2,2.1,1.7,1,0.9,1.1,1.1,-0.9,-0.3,0.2,0.7,1.2,1.8,2.2,2.5,1.7,0.8,0.6,0.5,0.6,-0.7,-0.1,0.4,0.8,1.4,1.9,2.4,2.7,1.6,0.7,0.7,0.6,0.6,-0.5,0,0.5,1,1.6,2.1,2.6,2.4,1.4,0.8,0.7,0.7,0.7,-0.3,0.2,0.7,1.2,1.7,2.2,2.7,2.1,1.2,0.9,0.8,0.8,0.8,-0.1,0.3,0.8,1.4,1.9,2.4,2.7,1.8,1.1,1,0.9,0.9,0.8]
  }
};

const design = {
  bury: 4,
  tone: {
    wall: 'a8916a',
    wall2: '98835f',
    roof: '5f656a',
    roof2: '8f8a7a',
    trim: 'bda67c',
    base: '6f6554',
    glass: '33322e',
    door: '40342a'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    roof: 'slate',
    roof2: 'gravel',
    trim: 'stone_sandstone',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [9.8,-12,17.8,17.6,23] },
      h: 26.6,
      floors: [7,7,6,6],
      face: {
        style: 'romanesque',
        bay: 6,
        w: 0.8,
        h: 0.3,
        surround: 'flat',
        lights: [1,1],
        rows: { "0": { none: true }, "3": { bay: 5 } }
      },
      base: { h: 2.4, out: 0.35, color: '8d7a5a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.5, gap: 1, h: 1 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { rect: [6.05,-21.09,4.3,4.3,23] },
      h: 28.8,
      floors: 5,
      face: { style: 'slits', bay: 9, w: 0.24, h: 0.24 },
      base: { h: 2.4, out: 0.35, color: '8d7a5a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.7 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { rect: [18.94,-15.62,4.3,4.3,23] },
      h: 28.8,
      floors: 5,
      face: { style: 'slits', bay: 9, w: 0.24, h: 0.24 },
      base: { h: 2.4, out: 0.35, color: '8d7a5a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.7 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { rect: [13.55,-2.91,4.3,4.3,23] },
      h: 28.8,
      floors: 5,
      face: { style: 'slits', bay: 9, w: 0.24, h: 0.24 },
      base: { h: 2.4, out: 0.35, color: '8d7a5a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.7 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { rect: [0.66,-8.38,4.3,4.3,23] },
      h: 28.8,
      floors: 5,
      face: { style: 'slits', bay: 9, w: 0.24, h: 0.24 },
      base: { h: 2.4, out: 0.35, color: '8d7a5a' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 1, gap: 0.65, h: 0.7 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: {
        ring: [[8.8,49],[15.4,39.8],[17.4,40.3],[18,36.8],[16,35.7],[15.2,27],[17.4,22.7],[15.4,17.7],[13.2,17.1],[15.5,6.1],[21.5,-6.5],[22.3,-15.4],[27.1,-25.7],[24.74,-26.8],[19.75,-16.09],[18.95,-7.2],[13.02,5.26],[10.15,18.96],[13.47,19.87],[14.55,22.57],[12.54,26.49],[13.54,37.31],[15.12,38.19],[15.31,37.1],[14.32,36.85],[6.69,47.48]]
      },
      h: 9.6,
      floors: [5.4,4.2],
      face: {
        bay: 6.5,
        w: 0.95,
        h: 0.22,
        sillAt: 0.4,
        lights: [1,1],
        sill: false,
        surround: 'flat',
        rows: { "0": { none: true } }
      },
      base: { h: 1.6, out: 0.5 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: '9a8f76' }
    },
    {
      of: {
        ring: [[27.1,-25.7],[28.8,-34.4],[27.3,-38.7],[21.7,-47.7],[20.6,-51.4],[14.9,-56.3],[7.7,-58.1],[2.1,-57.2],[-5,-50.4],[-8.6,-48.7],[-12.8,-41],[-8.94,-38.89],[-5.42,-45.33],[-2.47,-46.73],[4.15,-53.07],[7.51,-53.61],[12.82,-52.28],[16.75,-48.91],[17.65,-45.88],[23.31,-36.79],[24.25,-34.08],[22.78,-26.54]]
      },
      h: 10,
      floors: [5.6,4.4],
      face: {
        bay: 6.5,
        w: 0.95,
        h: 0.22,
        sillAt: 0.4,
        lights: [1,1],
        sill: false,
        surround: 'flat',
        rows: { "0": { none: true } }
      },
      base: { h: 1.6, out: 0.5 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: '9a8f76' }
    },
    {
      of: {
        ring: [[-12.8,-41],[-24.6,-25.1],[-30.1,-4.4],[-29.7,17.4],[-26.5,23.7],[-18.4,46],[-16.33,45.25],[-24.48,22.82],[-27.51,16.85],[-27.89,-4.13],[-22.58,-24.13],[-11.03,-39.69]]
      },
      h: 8.4,
      floors: [4.6,3.8],
      face: {
        bay: 7,
        w: 0.95,
        h: 0.24,
        sillAt: 0.4,
        lights: [1,1],
        sill: false,
        surround: 'flat',
        rows: { "0": { none: true } }
      },
      base: { h: 1.6, out: 0.5 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: '9a8f76' }
    },
    {
      of: { circle: [-14.4,50.6,6.5,14] },
      h: 14.6,
      floors: 3,
      slot: 'wall2',
      face: 'blank',
      faces: {
        "1": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "4": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "7": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "10": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "13": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } }
      },
      base: { h: 2, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 0.9 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { circle: [2,51.6,7.1,14] },
      h: 14.6,
      floors: 3,
      slot: 'wall2',
      face: 'blank',
      faces: {
        "1": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "4": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "7": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "10": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } },
        "13": { n: 1, w: 0.9, h: 0.24, sillAt: 0.4, lights: [1,1], sill: false, surround: 'flat', rows: { "0": { none: true } } }
      },
      base: { h: 2, out: 0.45 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1.5, gap: 0.9, h: 0.9 }, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { rect: [-6.8,49.6,5.6,8.6,0] },
      h: 12.6,
      floors: 3,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8, crenel: true, slot: 'roof2', color: '8f8a7a' }
    },
    {
      of: { ring: [[12.6,39.2],[15.4,39.95],[17.55,40.45],[18.2,36.7],[16.1,35.55],[12.9,35.2]] },
      h: 11,
      floors: 2,
      face: { style: 'slits', bay: 4 },
      base: { h: 1.6, out: 0.5 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 0.7 }, slot: 'roof2', color: '9a8f76' }
    },
    {
      of: { ring: [[20.1,-3.6],[22.2,-4],[23.7,-7.6],[22.7,-10.5],[19.6,-11]] },
      h: 12.4,
      floors: 2,
      face: { style: 'slits', bay: 4 },
      base: { h: 1.6, out: 0.5 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.9, gap: 0.6, h: 0.7 }, slot: 'roof2', color: '9a8f76' }
    },
    {
      of: { ring: [[-27.6,12.2],[-15.6,7],[-3.6,36.5],[-5.2,43.6],[-15.8,45],[-24.6,23.2],[-27.6,17]] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1 },
      base: { h: 0.5 },
      roof: { type: 'hip', pitch: 32, over: 0.25 }
    },
    {
      of: { ring: [[1.4,24.4],[9.2,26.2],[4.6,43.6],[-3,43.6]] },
      h: 4.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 4, w: 1.1 },
      base: { h: 0.5 },
      roof: { type: 'gable', pitch: 36, over: 0.25, dir: -76 }
    },
    {
      of: { ring: [[-9.4,-26.2],[-5.1,-24.4],[5.6,-49],[1.4,-50.4]] },
      h: 6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: '9a8f76' }
    },
    { of: 'plan', h: 1, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      path: [[8.46,48.76],[15.23,39.32],[17.06,39.78],[17.54,37.02],[15.6,35.96],[14.77,26.92],[16.94,22.68],[15.09,18.05],[12.71,17.4],[15.1,5.96],[21.09,-6.61],[21.89,-15.51],[26.72,-25.88]],
      y: 9.55,
      h: 0.75,
      thick: 0.75,
      crenel: { w: 1.5, gap: 1, h: 0.75, t: 0.6 },
      color: 'a8916a',
      top: '9a8f76'
    },
    {
      t: 'wall',
      path: [[26.69,-25.78],[28.37,-34.37],[26.92,-38.52],[21.31,-47.53],[20.23,-51.16],[14.7,-55.92],[7.68,-57.67],[2.3,-56.81],[-4.76,-50.05],[-8.3,-48.38],[-12.43,-40.8]],
      y: 9.95,
      h: 0.75,
      thick: 0.75,
      crenel: { w: 1.5, gap: 1, h: 0.75, t: 0.6 },
      color: 'a8916a',
      top: '9a8f76'
    },
    {
      t: 'wall',
      path: [[-12.46,-40.75],[-24.21,-24.91],[-29.68,-4.35],[-29.28,17.3],[-26.11,23.53],[-18.01,45.86]],
      y: 8.35,
      h: 0.75,
      thick: 0.75,
      crenel: { w: 1.5, gap: 1, h: 0.75, t: 0.6 },
      color: 'a8916a',
      top: '9a8f76'
    },
    { t: 'door', mass: 8, edge: 0, w: 2.6, h: 4.2, head: 'round', surround: 'arch', steps: 0, trim: 'bda67c' },
    { t: 'window', mass: 8, edge: 0, y: 6.4, w: 1.4, h: 1.8, head: 'round', lights: [2,2], trim: 'bda67c' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
