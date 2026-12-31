// Logan Rock: Logan Rock: a big rounded granite block that rests at a narrow contact on the stacked granite of Treryn Dinas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'logan_rock',
  title: 'Logan Rock',
  anchor: [-5.63688762,50.04091184],
  heading: 45,
  description: 'Logan Rock: a big rounded granite block that rests at a narrow contact on the stacked granite of Treryn Dinas.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  mat: { base: 'stone_granite' },
  tone: { base: 'a39c8d' },
  masses: [],
  parts: [
    {
      t: 'crag',
      ring: [[-2.012,-0.508],[-2.138,0.563],[-2.494,1.661],[-3.24,1.965],[-3.917,1.915],[-4.531,1.851],[-5.203,1.759],[-5.87,1.306],[-5.99,0.158],[-5.891,-0.916],[-5.788,-1.892],[-5.662,-2.963],[-5.306,-4.061],[-4.56,-4.365],[-3.883,-4.315],[-3.269,-4.251],[-2.597,-4.159],[-1.93,-3.706],[-1.81,-2.558],[-1.909,-1.484]],
      h: 2.9,
      shape: [1.04,1,0.99,0.98,0.97,0.95,0.9,0.78],
      stain: '7a7565',
      beds: 0.5,
      bed: 1.4,
      rough: 0.6,
      seed: 4,
      detail: 0.42
    },
    {
      t: 'crag',
      ring: [[1.725,-0.477],[1.772,0.669],[1.602,1.882],[0.932,2.323],[0.273,2.38],[-0.328,2.411],[-0.989,2.424],[-1.701,2.055],[-1.997,0.867],[-2.07,-0.279],[-2.125,-1.323],[-2.172,-2.469],[-2.002,-3.682],[-1.332,-4.123],[-0.673,-4.18],[-0.072,-4.211],[0.589,-4.224],[1.301,-3.855],[1.597,-2.667],[1.67,-1.521]],
      h: 2.6,
      shape: [1.03,1,0.99,0.98,0.97,0.95,0.9,0.8],
      stain: '7a7565',
      beds: 0.5,
      bed: 1.3,
      rough: 0.6,
      seed: 14,
      detail: 0.42
    },
    {
      t: 'crag',
      ring: [[5.153,-0.486],[5.053,0.518],[4.741,1.552],[4.056,1.849],[3.431,1.814],[2.863,1.764],[2.241,1.69],[1.619,1.278],[1.491,0.206],[1.567,-0.799],[1.647,-1.714],[1.747,-2.718],[2.059,-3.752],[2.744,-4.049],[3.369,-4.014],[3.937,-3.964],[4.559,-3.89],[5.181,-3.478],[5.309,-2.406],[5.233,-1.401]],
      h: 2.3,
      shape: [1.05,1,0.99,0.98,0.96,0.93,0.87,0.72],
      stain: '7a7565',
      beds: 0.5,
      bed: 1.2,
      rough: 0.6,
      seed: 24,
      detail: 0.4
    },
    {
      t: 'crag',
      ring: [[3.407,2.682],[3.417,3.135],[3.058,3.635],[1.906,3.875],[0.796,3.961],[-0.215,4.032],[-1.325,4.101],[-2.5,4.023],[-2.925,3.578],[-2.978,3.129],[-3.007,2.718],[-3.017,2.265],[-2.658,1.765],[-1.506,1.525],[-0.396,1.439],[0.615,1.368],[1.725,1.299],[2.9,1.377],[3.325,1.822],[3.378,2.271]],
      h: 1.3,
      shape: [1.03,1,0.99,0.97,0.94,0.88,0.74],
      stain: '7f7a69',
      beds: 0.4,
      rough: 0.6,
      seed: 34,
      detail: 0.25
    },
    {
      t: 'crag',
      ring: [[-2.745,-1.042],[-2.868,-0.589],[-3.16,-0.154],[-3.712,-0.121],[-4.204,-0.235],[-4.649,-0.346],[-5.136,-0.476],[-5.609,-0.765],[-5.663,-1.285],[-5.559,-1.743],[-5.455,-2.158],[-5.332,-2.611],[-5.04,-3.046],[-4.488,-3.079],[-3.996,-2.965],[-3.551,-2.854],[-3.064,-2.724],[-2.591,-2.435],[-2.537,-1.915],[-2.641,-1.457]],
      y: 2.6,
      h: 1.8,
      shape: [0.9,0.98,1,1,0.98,0.95,0.88,0.7],
      stain: '7f7a69',
      beds: 0,
      rough: 0.5,
      seed: 6,
      detail: 0.26
    },
    {
      t: 'crag',
      ring: [[3.457,-1.056],[3.524,-0.521],[3.304,0.085],[2.415,0.419],[1.541,0.568],[0.744,0.694],[-0.134,0.822],[-1.081,0.78],[-1.479,0.271],[-1.58,-0.259],[-1.657,-0.744],[-1.724,-1.279],[-1.504,-1.885],[-0.615,-2.219],[0.259,-2.368],[1.056,-2.494],[1.934,-2.622],[2.881,-2.58],[3.279,-2.071],[3.38,-1.541]],
      y: 2.42,
      h: 2.7,
      shape: [0.58,0.9,0.98,1,1,0.99,0.95,0.86,0.66],
      lean: [-0.35,0],
      stain: '868170',
      beds: 0,
      ribs: 0.25,
      rough: 0.45,
      seed: 8,
      detail: 0.62
    }
  ],
  bury: 2
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
