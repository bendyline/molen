// Wideford Hill Chambered Cairn: The Wideford Hill chambered cairn on Orkney: a low oval mound of three stepped rings of dry stone walling with turf between them and a small dark entrance in the lowest wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wideford_hill_chambered_cairn',
  title: 'Wideford Hill Chambered Cairn',
  anchor: [-3.02934,58.99328],
  heading: 90,
  description: 'The Wideford Hill chambered cairn on Orkney: a low oval mound of three stepped rings of dry stone walling with turf between them and a small dark entrance in the lowest wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 1.5,
  tone: { wall: '8b8678', trim: '6f7444', base: '8b8678' },
  mat: { wall: 'stone_drywall', trim: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[0,7],[2.06,6.8],[4,6.2],[5.7,5.24],[7.08,3.98],[8.04,2.48],[8.54,0.84],[8.54,-0.84],[8.04,-2.48],[7.08,-3.98],[5.7,-5.24],[4,-6.2],[2.06,-6.8],[0,-7],[-2.06,-6.8],[-4,-6.2],[-5.7,-5.24],[-7.08,-3.98],[-8.04,-2.48],[-8.54,-0.84],[-8.54,0.84],[-8.04,2.48],[-7.08,3.98],[-5.7,5.24],[-4,6.2],[-2.06,6.8]],
      closed: true,
      h: 0.9,
      thick: 0.45,
      slot: 'wall',
      color: '8b8678'
    },
    {
      t: 'prism',
      of: {
        ring: [[0,6.72],[1.99,6.52],[3.87,5.95],[5.52,5.03],[6.85,3.82],[7.78,2.38],[8.26,0.81],[8.26,-0.81],[7.78,-2.38],[6.85,-3.82],[5.52,-5.03],[3.87,-5.95],[1.99,-6.52],[0,-6.72],[-1.99,-6.52],[-3.87,-5.95],[-5.52,-5.03],[-6.85,-3.82],[-7.78,-2.38],[-8.26,-0.81],[-8.26,0.81],[-7.78,2.38],[-6.85,3.82],[-5.52,5.03],[-3.87,5.95],[-1.99,6.52]]
      },
      y: 0.45,
      h: 0.55,
      inset: 0.45,
      slot: 'trim',
      color: '6f7444'
    },
    {
      t: 'wall',
      path: [[0,4.9],[1.48,4.76],[2.88,4.34],[4.11,3.67],[5.1,2.78],[5.8,1.74],[6.15,0.59],[6.15,-0.59],[5.8,-1.74],[5.1,-2.78],[4.11,-3.67],[2.88,-4.34],[1.48,-4.76],[0,-4.9],[-1.48,-4.76],[-2.88,-4.34],[-4.11,-3.67],[-5.1,-2.78],[-5.8,-1.74],[-6.15,-0.59],[-6.15,0.59],[-5.8,1.74],[-5.1,2.78],[-4.11,3.67],[-2.88,4.34],[-1.48,4.76]],
      closed: true,
      h: 1.75,
      thick: 0.45,
      slot: 'wall',
      color: '8b8678'
    },
    {
      t: 'prism',
      of: {
        ring: [[0,4.62],[1.42,4.49],[2.75,4.09],[3.93,3.46],[4.87,2.62],[5.54,1.64],[5.88,0.56],[5.88,-0.56],[5.54,-1.64],[4.87,-2.62],[3.93,-3.46],[2.75,-4.09],[1.42,-4.49],[0,-4.62],[-1.42,-4.49],[-2.75,-4.09],[-3.93,-3.46],[-4.87,-2.62],[-5.54,-1.64],[-5.88,-0.56],[-5.88,0.56],[-5.54,1.64],[-4.87,2.62],[-3.93,3.46],[-2.75,4.09],[-1.42,4.49]]
      },
      y: 1.3,
      h: 0.55,
      inset: 0.45,
      slot: 'trim',
      color: '6f7444'
    },
    {
      t: 'wall',
      path: [[0,2.9],[0.93,2.82],[1.81,2.57],[2.59,2.17],[3.21,1.65],[3.65,1.03],[3.87,0.35],[3.87,-0.35],[3.65,-1.03],[3.21,-1.65],[2.59,-2.17],[1.81,-2.57],[0.93,-2.82],[0,-2.9],[-0.93,-2.82],[-1.81,-2.57],[-2.59,-2.17],[-3.21,-1.65],[-3.65,-1.03],[-3.87,-0.35],[-3.87,0.35],[-3.65,1.03],[-3.21,1.65],[-2.59,2.17],[-1.81,2.57],[-0.93,2.82]],
      closed: true,
      h: 2.5,
      thick: 0.45,
      slot: 'wall',
      color: '8b8678'
    },
    {
      t: 'prism',
      of: {
        ring: [[0,2.62],[0.87,2.54],[1.68,2.32],[2.4,1.96],[2.98,1.49],[3.38,0.93],[3.59,0.32],[3.59,-0.32],[3.38,-0.93],[2.98,-1.49],[2.4,-1.96],[1.68,-2.32],[0.87,-2.54],[0,-2.62],[-0.87,-2.54],[-1.68,-2.32],[-2.4,-1.96],[-2.98,-1.49],[-3.38,-0.93],[-3.59,-0.32],[-3.59,0.32],[-3.38,0.93],[-2.98,1.49],[-2.4,1.96],[-1.68,2.32],[-0.87,2.54]]
      },
      y: 2.05,
      h: 0.55,
      inset: 0.45,
      slot: 'trim',
      color: '6f7444'
    },
    { t: 'box', at: [0,0,7.12], size: [0.75,0.7,0.35], color: '17150f', slot: 'paint' },
    {
      t: 'boxes',
      at: [[0,0.7,7.15,1.5,0.22,0.45],[-0.62,0,7.15,0.45,0.7,0.45],[0.62,0,7.15,0.45,0.7,0.45]],
      color: '79746a',
      slot: 'paint'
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
