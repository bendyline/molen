// St. George's Castle, Preveza: A fort of 1807 at the southern edge of Preveza, built under Ali Pasha. A many-sided circuit of thick stone walls with angular bastions encloses a flat court with a few plain tiled buildings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_george_s_castle_preveza',
  title: 'St. George\'s Castle, Preveza',
  anchor: [20.74989171,38.94885481],
  heading: 85.60129465,
  description: 'A fort of 1807 at the southern edge of Preveza, built under Ali Pasha. A many-sided circuit of thick stone walls with angular bastions encloses a flat court with a few plain tiled buildings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -72.9,
    z: -53.5,
    step: 7,
    nx: 22,
    h: [-3.4,-3.2,-3.1,-3,-2.9,-2.8,-2.7,-2.6,-2.6,-2.6,-2.6,-2.5,-2.4,-2.2,-1.9,-1.5,-1.1,-0.7,-0.4,-0.2,-0.3,-0.4,-3,-2.9,-2.8,-2.7,-2.5,-2.4,-2.3,-2.2,-2.3,-2.3,-2.2,-2.2,-2,-1.8,-1.4,-1.1,-0.7,-0.3,0,0.2,0.2,0.1,-2.7,-2.6,-2.5,-2.3,-2.2,-2,-1.9,-1.9,-1.9,-1.9,-1.8,-1.7,-1.5,-1.3,-1,-0.7,-0.3,0.1,0.4,0.7,0.7,0.7,-2.5,-2.3,-2.2,-2,-1.8,-1.7,-1.6,-1.5,-1.6,-1.5,-1.4,-1.3,-1.1,-0.9,-0.5,-0.2,0.2,0.6,0.9,1.2,1.2,1.2,-2.3,-2.1,-1.9,-1.8,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.7,-0.5,-0.1,0.2,0.6,1,1.3,1.7,1.8,1.8,-2,-1.8,-1.7,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.8,-0.7,-0.5,-0.3,-0.1,0.3,0.6,1,1.3,1.6,2,2.1,2.3,-1.8,-1.7,-1.5,-1.4,-1.2,-1.1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.2,0,0.2,0.6,0.9,1.2,1.6,1.9,2.3,2.6,2.8,-1.6,-1.5,-1.4,-1.2,-1.1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.2,0,0.2,0.5,0.7,1,1.4,1.7,2,2.4,2.6,2.9,-1.6,-1.4,-1.3,-1.1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.2,0,0.1,0.3,0.6,0.9,1.1,1.4,1.7,2.1,2.5,2.7,3,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.2,0.4,0.6,0.8,1.1,1.3,1.6,1.9,2.2,2.5,2.7,-1.5,-1.3,-1.2,-1,-0.8,-0.7,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.6,0.8,1,1.2,1.4,1.7,1.9,2.2,2.4,-1.5,-1.3,-1.2,-1,-0.9,-0.7,-0.6,-0.5,-0.3,-0.2,0,0.1,0.3,0.5,0.6,0.8,1,1.2,1.4,1.6,1.8,2.1,-1.5,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.5,0.7,0.8,1,1.1,1.2,1.5,1.7,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,0.9,1.1,1.3,-1.6,-1.4,-1.3,-1.3,-1.1,-1,-0.9,-0.8,-0.7,-0.5,-0.3,-0.2,0,0.1,0.3,0.3,0.3,0.4,0.5,0.6,0.7,0.9,-1.6,-1.6,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,0.1,0.1,0.1,0.1,0.2,0.3,0.4,0.5,-1.7,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,0,0.1,0.2]
  }
};

const design = {
  front: 0,
  bury: 5,
  tone: {
    wall: 'bcae93',
    wall2: 'ece6d8',
    trim: 'cabfa6',
    roof: 'b0714f',
    roof2: 'a3a577',
    base: '9d9078',
    glass: '34383a',
    door: '4b3a2a'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'plaster_lime',
    trim: 'stone_limestone',
    roof: 'tile_ceramic',
    roof2: 'gravel',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: {
        ring: [[-20,-49],[-33,-49.3],[-38.4,-42.2],[-47.6,-31.8],[-57.1,-17.4],[-68.7,24.6],[-65,49.3],[-46.3,45.4],[-44.9,36.5],[62.4,45.4],[58.63044705977054,38.56501310988804],[-50.38241265439975,29.522939936951275],[-52.023215083891074,39.953755381574695],[-59.59109197082605,41.532082646764344],[-62.06740313708724,25.00103242875047],[-51.10825092904454,-14.678656600369663],[-42.4272412370247,-27.83723971248394],[-33.37205197428058,-38.073540618194684],[-29.834161333599177,-42.72521164575727],[-22.267615173882078,-42.55059904207149]]
      },
      h: 4.2,
      floors: 1,
      face: 'blank',
      skip: [9,19],
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: 'a3a577' }
    },
    {
      of: {
        ring: [[62.4,45.4],[68.7,33.3],[68.7,25.2],[46.8,-5.9],[28,-21.8],[-6.8,-38.9],[-20,-49],[-22.267615173882078,-42.55059904207149],[-10.241310563453464,-33.348653847728386],[24.41432082335017,-16.319593597316256],[41.965687903952585,-1.4756182472323003],[62.2,27.258952811538233],[62.2,31.709205081828287],[58.63044705977054,38.56501310988804]]
      },
      h: 4.2,
      floors: 1,
      face: 'blank',
      skip: [6,13],
      base: false,
      roof: { type: 'flat', slot: 'roof2', color: 'a3a577' }
    },
    {
      of: { ring: [[3,30.8],[3.7,12.7],[-29.3,11.3],[-29.9,29.4]] },
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.8, w: 1.1, h: 0.48, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { ring: [[44.4,11.2],[35,17.9],[43.8,30.2],[57.1,20.8],[53.3,15.6],[49.4,18.6]] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4, w: 1.1, h: 0.45, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { ring: [[-47.8,21.8],[-40.6,22.1],[-39.7,7.7],[-47.1,7.4]] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4, w: 1.1, h: 0.45, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'wall',
      closed: true,
      path: [[-46.3,45.4],[-44.9,36.5],[62.4,45.4],[68.7,33.3],[68.7,25.2],[46.8,-5.9],[28,-21.8],[-6.8,-38.9],[-20,-49],[-33,-49.3],[-38.4,-42.2],[-47.6,-31.8],[-57.1,-17.4],[-68.7,24.6],[-65,49.3]],
      thick: 2.2,
      y: 4.2,
      h: 0.95,
      top: 'cabfa6',
      crenel: { w: 4.6, gap: 1.3, h: 0.9, t: 2.1 }
    },
    { t: 'bands', mass: 0, ys: [3.9], h: 0.3, out: 0.16, color: 'a89b80' },
    { t: 'bands', mass: 1, ys: [3.9], h: 0.3, out: 0.16, color: 'a89b80' },
    {
      t: 'gate',
      at: [10.2,-29.7],
      w: 8,
      h: 7,
      thick: 9,
      deg: 206.2,
      arches: [{"w":3,"h":4.2}],
      slot: 'trim',
      color: 'cabfa6',
      cornice: 'classical'
    },
    { t: 'box', at: [10.4,0,-29.4], size: [3.2,4.4,8.6], slot: 'door', color: '4b3a2a', deg: 26.2 },
    { t: 'door', mass: 2, edge: 0, w: 1.5, h: 2.5 },
    { t: 'turned', at: [-20,-34], slot: 'base', color: '5a5650', layers: [[0,1.5],[0.5,1.15],[0.95,0.25]] },
    { t: 'turned', at: [-28,-32], slot: 'base', color: '5a5650', layers: [[0,1.5],[0.5,1.15],[0.95,0.25]] },
    { t: 'turned', at: [56,34], slot: 'base', color: '5a5650', layers: [[0,1.5],[0.5,1.15],[0.95,0.25]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
