// Norwegian Glacier Museum: The Norwegian Glacier Museum at Fjærland by Sverre Fehn: long low pale concrete wings and a round hall, concrete stair ramps climbing onto the roof, and at the entrance a steep triangular timber porch with a centre post.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norwegian_glacier_museum',
  title: 'Norwegian Glacier Museum',
  anchor: [6.76311314,61.42338721],
  heading: -14.036,
  description: 'The Norwegian Glacier Museum at Fjærland by Sverre Fehn: long low pale concrete wings and a round hall, concrete stair ramps climbing onto the roof, and at the entrance a steep triangular timber porch with a centre post.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-40.83,10.58],[-39.64,19.42],[-15.57,16.16],[-11.38,21.77],[-8.29,19.45],[-6.05,22.22],[4.97,13.49],[40.17,8.74],[38.99,-0.09],[-3.65,5.59],[-1.65,-1.86],[-0.19,-0.6],[1.44,-7.11],[0.5,-6.91],[0.47,-9.13],[-0.64,-13.53],[-2.17,-16.26],[-3.65,-17.96],[-5.94,-20.01],[-8.57,-21.25],[-11.03,-22.01],[-10.86,-22.7],[-17.65,-21.46],[-17.54,-21.29],[-20.66,-18.82],[-22.6,-16.37],[-24.41,-12.7],[-25,-10.34],[-25.1,-6.39],[-24.62,-3.62],[-25.51,-3.55],[-22.02,2.47],[-20.98,0.67],[-17.2,7.36]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'aeaca4', trim: 'c2c0b8', roof: '8f8d86', base: '8a877f', glass: '2e3a42', door: '8a5a34' },
  mat: { wall: 'concrete_plain', roof: 'gravel', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 6, w: 1.4, h: 0.35, sillAt: 0.45 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [-12.5,-11,7.5,18] },
      y: 0.02,
      h: 7,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-32,11.4,13,5,0] },
      y: 0.02,
      h: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 180, pitch: 24 }
    },
    {
      of: { rect: [-32,20.4,13,3.4,0] },
      y: 0.02,
      h: 0.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: 180, pitch: 26 }
    },
    {
      of: { rect: [-40.2,15,0.9,6.4,0] },
      y: 0.02,
      h: 3.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      color: '2e2a26'
    }
  ],
  parts: [
    {
      t: 'sheet',
      faces: [
        [[-40.5,3.3,9.3],[-47.1,3.3,9.3],[-47.1,9.25,15],[-40.5,9.25,15]],
        [[-47.1,3.3,20.7],[-40.5,3.3,20.7],[-40.5,9.25,15],[-47.1,9.25,15]]
      ],
      color: '6e4a32'
    },
    { t: 'box', at: [-37.9,1.3271372111851216,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-36.75,1.8391501992899382,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-35.6,2.351163187394755,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-34.449999999999996,2.863176175499571,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-33.3,3.3751891636043876,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-32.15,3.887202151709204,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-31,4.39921513981402,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-29.85,4.911228127918837,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-28.7,5.423241116023653,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-27.549999999999997,5.93525410412847,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-26.4,6.447267092233286,11.4], size: [0.45,0.16,4.7], color: '6f6d66', near: 1 },
    { t: 'box', at: [-37.9,0.9526395531395169,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-36.75,1.5135320299902575,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-35.6,2.074424506840998,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-34.449999999999996,2.6353169836917387,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-33.3,3.1962094605424793,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-32.15,3.75710193739322,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-31,4.31799441424396,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-29.85,4.8788868910947,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-28.7,5.439779367945441,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-27.549999999999997,6.000671844796182,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    { t: 'box', at: [-26.4,6.561564321646922,20.4], size: [0.45,0.16,3.1], color: '6f6d66', near: 1 },
    {
      t: 'rods',
      color: '9c6233',
      lines: [
        [[-46.5,3.5,9.8],[-46.5,9,15],0.24],
        [[-46.5,3.5,20.2],[-46.5,9,15],0.24],
        [[-46.5,3.5,9.8],[-46.5,3.5,20.2],0.22],
        [[-46.5,3.5,15],[-46.5,9,15],0.2],
        [[-46.5,3.5,15],[-46.5,6.25,12.4],0.14],
        [[-46.5,3.5,15],[-46.5,6.25,17.6],0.14],
        [[-46.5,0,11.8],[-46.5,3.5,11.8],0.26],
        [[-46.5,0,18.2],[-46.5,3.5,18.2],0.26],
        [[-41.9,3.5,9.8],[-41.9,9,15],0.24],
        [[-41.9,3.5,20.2],[-41.9,9,15],0.24],
        [[-41.9,3.5,9.8],[-41.9,3.5,20.2],0.22],
        [[-41.9,3.5,15],[-41.9,9,15],0.2],
        [[-41.9,3.5,15],[-41.9,6.25,12.4],0.14],
        [[-41.9,3.5,15],[-41.9,6.25,17.6],0.14],
        [[-41.9,0,11.8],[-41.9,3.5,11.8],0.26],
        [[-41.9,0,18.2],[-41.9,3.5,18.2],0.26]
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
