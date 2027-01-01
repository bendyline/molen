// Eye Castle: Eye Castle: the ruined flint shell of a Victorian folly, with brick bands and broken battlements, crowning the steep grassy Norman motte.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'eye_castle',
  title: 'Eye Castle',
  anchor: [1.15014332,52.3201],
  heading: -15,
  description: 'Eye Castle: the ruined flint shell of a Victorian folly, with brick bands and broken battlements, crowning the steep grassy Norman motte.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -22.8,
    step: 6,
    nx: 9,
    h: [1.4,1.1,0.7,0.3,0,-0.4,-0.8,-1.1,-1.3,1.5,1.2,0.9,0.5,0,-0.4,-0.7,-1.1,-1.3,1.6,1.3,0.9,0.5,0,-0.4,-0.8,-1.1,-1.4,1.5,1.2,0.9,0.5,0,-0.4,-0.8,-1.1,-1.5,1.2,1,0.7,0.3,-0.1,-0.5,-0.8,-1.2,-1.5,0.9,0.7,0.4,0.1,-0.3,-0.6,-1,-1.4,-1.6,0.6,0.4,0.1,-0.2,-0.5,-0.9,-1.2,-1.5,-1.8,0.2,0,-0.3,-0.6,-0.8,-1.1,-1.4,-1.7,-1.9,-0.2,-0.3,-0.5,-0.8,-1.1,-1.3,-1.6,-1.8,-2]
  }
};

const design = {
  tone: { wall: '9c9584', base: '8b8474', roof2: '5f6e3c', trim: 'a2705a' },
  mat: { wall: 'stone_drywall', trim: 'brick', roof2: 'gravel', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'prism', of: { circle: [0,0,18,20] }, y: 0, h: 10, inset: 8.4, slot: 'roof2', color: '5f6e3c' },
    {
      t: 'wall',
      path: [[-2.87,7.89],[-6.03,5.85],[-7.97,2.64],[-8.33,-1.1],[-7.02,-4.62],[-4.31,-7.21],[-0.73,-8.37],[2.99,-7.85],[6.11,-5.76],[8.01,-2.53],[8.31,1.22],[6.95,4.72],[4.2,7.27]],
      h: [14.4,14.6,14.2,13,14.8,15,14.4,12.4,13.8,14.6,14.8,13.2,12.8],
      thick: 1.2,
      ragged: 0.035,
      step: 1.2,
      color: '9c9584',
      holes: [
        { edge: 1, at: 2, n: 1, sill: 11.4, h: 1.5, w: 0.6, head: 'pointed' },
        { edge: 3, at: 2, n: 1, sill: 11.4, h: 1.5, w: 0.6, head: 'pointed' },
        { edge: 5, at: 2, n: 1, sill: 11.4, h: 1.5, w: 0.6, head: 'pointed' },
        { edge: 7, at: 2, n: 1, sill: 11.4, h: 1.5, w: 0.6, head: 'pointed' },
        { edge: 9, at: 2, n: 1, sill: 11.4, h: 1.5, w: 0.6, head: 'pointed' }
      ]
    },
    { t: 'box', at: [-6.42195,9.6,6.230249999999999], size: [0.75,3.2,0.75], color: 'a2705a', deg: 135.86805144974556 },
    { t: 'box', at: [-8.48805,9.6,2.8116], size: [0.75,3.2,0.75], color: 'a2705a', deg: 161.6729527058508 },
    { t: 'box', at: [-8.87145,9.6,-1.1715], size: [0.75,3.2,0.75], color: 'a2705a', deg: -172.47745509686982 },
    { t: 'box', at: [-7.476299999999999,9.6,-4.9203], size: [0.75,3.2,0.75], color: 'a2705a', deg: -146.65029943753765 },
    {
      t: 'box',
      at: [-4.5901499999999995,9.6,-7.678649999999999],
      size: [0.75,3.2,0.75],
      color: 'a2705a',
      deg: -120.87017428860565
    },
    { t: 'box', at: [-0.77745,9.6,-8.91405], size: [0.75,3.2,0.75], color: 'a2705a', deg: -94.98450996516863 },
    {
      t: 'box',
      at: [3.1843500000000002,9.6,-8.360249999999999],
      size: [0.75,3.2,0.75],
      color: 'a2705a',
      deg: -69.14857717679392
    },
    { t: 'box', at: [6.50715,9.6,-6.134399999999999], size: [0.75,3.2,0.75], color: 'a2705a', deg: -43.311060307701624 },
    { t: 'box', at: [8.53065,9.6,-2.69445], size: [0.75,3.2,0.75], color: 'a2705a', deg: -17.528991674161713 },
    { t: 'box', at: [8.85015,9.6,1.2993], size: [0.75,3.2,0.75], color: 'a2705a', deg: 8.35199094496078 },
    { t: 'box', at: [7.40175,9.6,5.0268], size: [0.75,3.2,0.75], color: 'a2705a', deg: 34.1818647139257 },
    {
      t: 'wall',
      path: [[-3.09,8.48],[-6.47,6.28],[-8.56,2.84],[-8.94,-1.18],[-7.54,-4.96],[-4.62,-7.75],[-0.79,-8.99],[3.21,-8.43],[6.56,-6.19],[8.6,-2.71],[8.92,1.31],[7.46,5.07],[4.51,7.81]],
      h: 11.7,
      thick: 0.22,
      color: 'a2705a',
      near: 2
    },
    { t: 'wall', path: [[-3,-7.6],[-2.4,-1],[3.5,-0.4]], h: [12.6,11.4,11], thick: 0.8, ragged: 0.06, color: '948d7c' }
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
