// Panagia Varnakova Monastery: The monastery of Panagia Varnakova, founded in 1077 on a wooded ridge above the Gulf of Corinth and rebuilt from 1831: the church with its small tiled dome, and long stone ranges with orange tile roofs around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'panagia_varnakova_monastery',
  title: 'Panagia Varnakova Monastery',
  anchor: [21.9656727,38.4745449],
  heading: 83,
  description: 'The monastery of Panagia Varnakova, founded in 1077 on a wooded ridge above the Gulf of Corinth and rebuilt from 1831: the church with its small tiled dome, and long stone ranges with orange tile roofs around it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[7.68,-21.59],[4.32,-21.06],[3.81,-16.88],[16.69,14.38],[14.43,15.51],[16.76,23.34],[3.44,28.29],[-15.55,27.61],[-14.07,15.54],[-26.78,13.52],[-28.99,37.27],[0.94,37.17],[6.65,36.69],[31.35,25.36],[30.04,22.61],[34.01,20.98],[20.4,-12.01],[16.67,-10.36],[13.57,-17.8],[11.52,-16.41]]
    },
    {
      ring: [[-2.97,11.49],[-3.03,13.84],[3.35,13.68],[3.17,11.3],[4.59,11.24],[4.07,-11.43],[1.23,-13.19],[-2.3,-13.16],[-4.65,-11.32],[-4.16,11.58]]
    }
  ],
  parts: [],
  ground: {
    x: -33.8,
    z: -26.3,
    step: 6,
    nx: 14,
    h: [-4.8,-3.8,-3.1,-2.3,-1.9,-1.7,-1.5,-1.5,-1.5,-1.7,-1.9,-2.2,-2.8,-3.4,-4.7,-3.7,-2.9,-2.1,-1.7,-1.4,-1.1,-1.1,-1.1,-1.3,-1.6,-1.9,-2.4,-3,-4.5,-3.6,-2.7,-1.9,-1.4,-1,-0.7,-0.7,-0.6,-0.8,-1.1,-1.5,-2.1,-2.7,-4.6,-3.6,-2.7,-1.9,-1.3,-0.7,-0.3,-0.2,0,-0.3,-0.6,-1.1,-1.8,-2.4,-4.7,-3.7,-2.8,-1.9,-1.2,-0.5,0,0.3,0.5,0.2,-0.2,-0.8,-1.5,-2.3,-4.8,-3.8,-2.8,-1.9,-1,-0.2,0.4,0.8,1,0.6,0.2,-0.5,-1.3,-2.2,-4.9,-3.9,-2.9,-1.9,-1.1,-0.3,0.3,0.8,1.1,0.8,0.4,-0.3,-1.2,-2.1,-5,-3.9,-2.9,-2,-1.2,-0.4,0.1,0.6,0.7,0.5,0.2,-0.5,-1.3,-2.1,-5,-4,-3,-2.1,-1.4,-0.6,-0.2,0.3,0.4,0.2,0,-0.7,-1.4,-2.2,-5.1,-4.1,-3.1,-2.3,-1.7,-1,-0.6,-0.2,-0.1,-0.2,-0.4,-0.9,-1.5,-2.2,-5.2,-4.2,-3.2,-2.5,-2,-1.4,-1.1,-0.7,-0.6,-0.6,-0.7,-1.1,-1.5,-2.2,-5.3,-4.3,-3.3,-2.7,-2.1,-1.7,-1.3,-1,-0.9,-0.9,-0.9,-1.2,-1.5,-2.1,-5.4,-4.4,-3.5,-2.9,-2.3,-1.9,-1.5,-1.2,-1.1,-1,-1.1,-1.3,-1.6,-2.1]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'a99a82',
    wall2: 'd8cbb2',
    roof: 'b05a38',
    trim: 'c9bda4',
    base: '8f836e',
    glass: '3a3c3a',
    door: '6a4632',
    metal: '9a8a60'
  },
  mat: { wall: 'stone_drywall', wall2: 'stone_limestone', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 0.95, h: 0.45, head: 'flat', lights: [2,2], frame: '6a4632', surround: 'lintel' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 23, over: 0.7 }
    },
    {
      of: 'plan:1',
      slot: 'wall2',
      h: 7,
      face: { style: 'arched', bay: 4, w: 0.9, h: 0.4, head: 'round' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.45 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [-0.1,-1.5],
      r: 1.9,
      drum: 1.9,
      y: 8.5,
      rise: 1.15,
      n: 8,
      wins: 8,
      shape: 'dome',
      dome: 'b05a38',
      roofSlot: 'roof',
      color: 'd8cbb2',
      lantern: false
    },
    { t: 'boxes', slot: 'metal', near: 1, at: [[-0.1,11.4,-1.5,0.12,1.2,0.12,0],[-0.1,12,-1.5,0.7,0.12,0.12,0]] },
    { t: 'door', mass: 1, at: [0.2,13.85], deg: 0, w: 1.6, h: 2.6, head: 'round' },
    { t: 'balcony', mass: 0, edge: 11, y: 3.2, w: 18, depth: 1.5, near: 1, color: '6a4632' },
    { t: 'chimneys', at: [[-20,26,9.4,0.8,0.8,0],[22,24,9.4,0.8,0.8,0],[12,-9,9.2,0.7,0.7,0]], near: 1 }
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
