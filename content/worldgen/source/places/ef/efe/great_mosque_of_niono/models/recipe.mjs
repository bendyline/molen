// Great Mosque of Niono: Great Mosque of Niono, a mud brick mosque finished in 1973 and honored with the Aga Khan Award: buttressed walls with blind arches and pointed pinnacles, one broad square tower and two stepped spires. No building is mapped here, so its size is an estimate that fills the middle of the street block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_mosque_of_niono',
  title: 'Great Mosque of Niono',
  anchor: [-5.9822411,14.2513298],
  heading: -1.5707963267948966,
  description: 'Great Mosque of Niono, a mud brick mosque finished in 1973 and honored with the Aga Khan Award: buttressed walls with blind arches and pointed pinnacles, one broad square tower and two stepped spires. No building is mapped here, so its size is an estimate that fills the middle of the street block.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.3,
    z: -23.6,
    step: 6,
    nx: 10,
    h: [0.9,1.2,1.5,1.8,1.8,1.8,1.8,1.5,1.1,0.7,0.6,0.8,1.1,1.4,1.4,1.4,1.5,1.2,0.9,0.6,0.2,0.4,0.6,0.7,0.9,1,1.2,0.9,0.6,0.3,-0.1,-0.1,0,0.1,0.3,0.6,0.9,0.6,0.2,-0.1,-0.5,-0.5,-0.5,-0.5,-0.1,0.2,0.5,0.2,-0.1,-0.4,-0.8,-0.8,-0.8,-0.8,-0.6,-0.4,-0.2,-0.3,-0.5,-0.7,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-0.8,-0.9,-1,-1.1,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.3,-1.3,-1.3,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.7,-1.6,-1.4,-1.3]
  }
};

const design = {
  deg: -17,
  front: 2,
  tone: {
    wall: 'b89a72',
    trim: 'b89a72',
    roof: 'a38a66',
    base: 'a58a64',
    glass: '3a2c20',
    door: '4a3424',
    metal: '4a3a2a',
    gold: '5a4632'
  },
  mat: { wall: 'earth_adobe', trim: 'earth_adobe', roof: 'earth_adobe', base: 'earth_adobe' },
  masses: [
    {
      of: { rect: [0,-2,36,24,-17] },
      h: 5.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.55,
        h: 0.68,
        sillAt: 0.1,
        surround: 'none',
        sill: false,
        lights: [1,1],
        glass: '9a7f5c',
        frame: '9a7f5c'
      },
      base: false,
      cornice: 'none',
      pilasters: { bay: 2.7, w: 0.5, d: 0.28, y: 0, under: -0.5, caps: false },
      roof: { type: 'flat', parapet: 0.7, coping: 'b0946c', crenel: { w: 1, gap: 1.7, h: 1.25, t: 0.6, style: 'pointed' } }
    },
    {
      of: { rect: [6.26,10.22,30,3.6,-17] },
      h: 3.3,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.1,
        h: 0.5,
        sillAt: 0.2,
        surround: 'none',
        sill: false,
        lights: [1,1],
        glass: '5a4632',
        frame: '9a7f5c'
      },
      base: false,
      cornice: 'none',
      pilasters: { bay: 2.7, w: 0.45, d: 0.25, y: 0, under: -0.3, caps: false },
      roof: { type: 'flat', parapet: 0.4, coping: 'b0946c' }
    },
    { of: { rect: [-4.46,16.21,1,1,-17] }, h: 3, hidden: true },
    {
      of: { rect: [-11.26,15.15,5.4,3,-17] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4, coping: 'b0946c' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-5.81,15.89],
      deg: -17,
      w: 5.2,
      h: 4.3,
      thick: 1.3,
      arches: [{"w":1.9,"h":2.7}],
      cornice: 'none',
      crenel: { w: 0.62, gap: 0.38, h: 1.25, t: 1, style: 'pointed' }
    },
    { t: 'turned', near: 1, at: [-8.26,16.75], layers: [[0,0.55],[4.3,0.5],[5.2,0.44],[5.9,0.2],[6.1,0.02]] },
    { t: 'turned', near: 1, at: [-3.29,15.23], layers: [[0,0.55],[4.3,0.5],[5.2,0.44],[5.9,0.2],[6.1,0.02]] },
    {
      t: 'tower',
      at: [-2.76,2.94],
      deg: -17,
      w: 5.4,
      h: 13.4,
      stages: [2.6,1.2],
      shrink: 0.86,
      belfry: { n: 2, w: 0.75, h: 0.5, head: 'round' },
      cornice: 'none',
      top: 'crenel',
      crenel: { w: 0.8, gap: 0.62, h: 0.95, t: 0.5, style: 'pointed' },
      pinnacles: 1.6
    },
    {
      t: 'tower',
      at: [6.23,-8.7],
      deg: -17,
      w: 3.6,
      h: 6.944,
      stages: [1],
      belfry: false,
      cornice: 'none',
      courses: false,
      top: 'none',
      crenel: false,
      pinnacles: 1.2
    },
    { t: 'prism', of: { rect: [6.23,-8.7,2.664,2.664,-17] }, y: 6.894, h: 3.024, inset: 0.28, top: 'b0946c' },
    { t: 'prism', of: { rect: [6.23,-8.7,1.584,1.584,-17] }, y: 9.868, h: 1.904, inset: 0.468, top: 'b0946c' },
    { t: 'turned', at: [6.23,-8.7], layers: [[11.648,0.432],[12.544,0.36000000000000004],[13.216,0.468],[13.888,0.05]] },
    {
      t: 'tower',
      at: [14.38,-0.84],
      deg: -17,
      w: 4,
      h: 7.563999999999999,
      stages: [1],
      belfry: false,
      cornice: 'none',
      courses: false,
      top: 'none',
      crenel: false,
      pinnacles: 1.2
    },
    { t: 'prism', of: { rect: [14.38,-0.84,2.96,2.96,-17] }, y: 7.513999999999999, h: 3.294, inset: 0.28, top: 'b0946c' },
    { t: 'prism', of: { rect: [14.38,-0.84,1.76,1.76,-17] }, y: 10.758, h: 2.074, inset: 0.52, top: 'b0946c' },
    {
      t: 'turned',
      at: [14.38,-0.84],
      layers: [[12.687999999999999,0.48],[13.664,0.4],[14.395999999999999,0.52],[15.127999999999998,0.05]]
    },
    { t: 'turned', at: [-21.31,-8.13], layers: [[0,0.95],[5.6,0.8],[7,0.62],[8,0.28],[8.5,0.03]], near: 1 },
    { t: 'turned', at: [13.12,-18.65], layers: [[0,0.95],[5.6,0.8],[7,0.62],[8,0.28],[8.5,0.03]], near: 1 },
    { t: 'turned', at: [-14.29,14.83], layers: [[0,0.95],[5.6,0.8],[7,0.62],[8,0.28],[8.5,0.03]], near: 1 },
    { t: 'turned', at: [20.14,4.3], layers: [[0,0.95],[5.6,0.8],[7,0.62],[8,0.28],[8.5,0.03]], near: 1 },
    {
      t: 'rods',
      near: 2,
      color: '4a3a2a',
      lines: [
        [[-5.78,9.2,2.31],[-6.5,9.2,2.52],0.06],
        [[-4.97,9.549999999999999,0.79],[-5.19,9.549999999999999,0.07],0.06],
        [[-5.34,9.2,3.73],[-6.06,9.2,3.94],0.06],
        [[-3.55,9.549999999999999,0.35],[-3.77,9.549999999999999,-0.36],0.06],
        [[-4.91,9.2,5.15],[-5.63,9.2,5.36],0.06],
        [[-2.13,9.549999999999999,-0.08],[-2.35,9.549999999999999,-0.8],0.06],
        [[-0.61,9.2,0.73],[0.1,9.2,0.51],0.06],
        [[-3.39,9.549999999999999,5.95],[-3.17,9.549999999999999,6.67],0.06],
        [[-0.18,9.2,2.15],[0.54,9.2,1.93],0.06],
        [[-1.97,9.549999999999999,5.52],[-1.75,9.549999999999999,6.24],0.06],
        [[0.25,9.2,3.57],[0.97,9.2,3.35],0.06],
        [[-0.55,9.549999999999999,5.08],[-0.33,9.549999999999999,5.8],0.06],
        [[-5.33,12,2.4],[-6.05,12,2.62],0.06],
        [[-4.64,12.35,1.11],[-4.86,12.35,0.39],0.06],
        [[-4.96,12,3.61],[-5.68,12,3.83],0.06],
        [[-3.43,12.35,0.74],[-3.65,12.35,0.02],0.06],
        [[-4.59,12,4.82],[-5.31,12,5.04],0.06],
        [[-2.23,12.35,0.37],[-2.44,12.35,-0.35],0.06],
        [[-0.93,12,1.05],[-0.22,12,0.83],0.06],
        [[-3.3,12.35,5.51],[-3.08,12.35,6.22],0.06],
        [[-0.56,12,2.26],[0.15,12,2.04],0.06],
        [[-2.09,12.35,5.14],[-1.87,12.35,5.85],0.06],
        [[-0.19,12,3.47],[0.52,12,3.25],0.06],
        [[-0.88,12.35,4.77],[-0.66,12.35,5.48],0.06],
        [[4.27,6.9,-9.11],[3.56,6.9,-8.89],0.06],
        [[4.8,7.25,-10.09],[4.58,7.25,-10.81],0.06],
        [[4.55,6.9,-8.19],[3.84,6.9,-7.97],0.06],
        [[5.72,7.25,-10.37],[5.5,7.25,-11.09],0.06],
        [[4.84,6.9,-7.27],[4.12,6.9,-7.05],0.06],
        [[6.64,7.25,-10.66],[6.42,7.25,-11.37],0.06],
        [[7.62,6.9,-10.13],[8.34,6.9,-10.35],0.06],
        [[5.82,7.25,-6.75],[6.04,7.25,-6.03],0.06],
        [[7.9,6.9,-9.21],[8.62,6.9,-9.43],0.06],
        [[6.74,7.25,-7.03],[6.96,7.25,-6.31],0.06],
        [[8.18,6.9,-8.29],[8.9,6.9,-8.51],0.06],
        [[7.66,7.25,-7.31],[7.88,7.25,-6.59],0.06],
        [[12.2,7.4,-1.3],[11.49,7.4,-1.08],0.06],
        [[12.79,7.75,-2.39],[12.57,7.75,-3.11],0.06],
        [[12.52,7.4,-0.27],[11.8,7.4,-0.05],0.06],
        [[13.81,7.75,-2.71],[13.59,7.75,-3.42],0.06],
        [[12.83,7.4,0.75],[12.11,7.4,0.97],0.06],
        [[14.84,7.75,-3.02],[14.62,7.75,-3.74],0.06],
        [[15.93,7.4,-2.44],[16.65,7.4,-2.66],0.06],
        [[13.93,7.75,1.34],[14.15,7.75,2.05],0.06],
        [[16.25,7.4,-1.41],[16.96,7.4,-1.63],0.06],
        [[14.95,7.75,1.02],[15.17,7.75,1.74],0.06],
        [[16.56,7.4,-0.39],[17.28,7.4,-0.61],0.06],
        [[15.98,7.75,0.71],[16.2,7.75,1.43],0.06],
        [[12.54,10.2,-1.23],[11.82,10.2,-1.01],0.06],
        [[13.03,10.549999999999999,-2.15],[12.81,10.549999999999999,-2.87],0.06],
        [[12.8,10.2,-0.36],[12.09,10.2,-0.14],0.06],
        [[13.9,10.549999999999999,-2.42],[13.68,10.549999999999999,-3.14],0.06],
        [[13.07,10.2,0.51],[12.35,10.2,0.73],0.06],
        [[14.77,10.549999999999999,-2.68],[14.55,10.549999999999999,-3.4],0.06],
        [[15.69,10.2,-2.19],[16.41,10.2,-2.41],0.06],
        [[14,10.549999999999999,1],[14.22,10.549999999999999,1.72],0.06],
        [[15.96,10.2,-1.32],[16.68,10.2,-1.54],0.06],
        [[14.86,10.549999999999999,0.74],[15.08,10.549999999999999,1.45],0.06],
        [[16.23,10.2,-0.46],[16.94,10.2,-0.68],0.06],
        [[15.73,10.549999999999999,0.47],[15.95,10.549999999999999,1.19],0.06]
      ]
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
