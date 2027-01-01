// Children's Discovery Museum of San Jose: Angular lilac-purple museum with sloped wedge roofs, a tall pale triangular peak over a deep blue recess, and a cream entrance gateway carrying its name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'children_s_discovery_museum_of_san_jose',
  title: 'Children\'s Discovery Museum of San Jose',
  anchor: [-121.89185989,37.32669218],
  heading: -77.005,
  description: 'Angular lilac-purple museum with sloped wedge roofs, a tall pale triangular peak over a deep blue recess, and a cream entrance gateway carrying its name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[8.56,-22.64],[2.75,-17.17],[1.45,-18.57],[-3.94,-13.43],[-4.27,-13.84],[-8.49,-9.94],[-6.63,-8.18],[-10.02,-4.96],[-26.13,-21.96],[-19.75,-28.06],[-20.65,-28.82],[-40.23,-10.17],[-21.58,9.4],[-30.72,18.34],[-28.46,20.74],[-33.8,26.11],[-25.49,34.67],[-12.53,22.18],[0.01,35.36],[5.99,29.6],[12.04,35.76],[25.23,23.21],[11.1,8.44],[40.23,-19.49],[29.94,-30.27],[21.16,-21.9],[21.51,-35.14],[8.96,-35.66]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'a28ac4', trim: 'eee2bc', roof: '8f84a0', base: '7a6896', glass: '33404c', door: '3a3a66', wall2: 'd8c6de' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 1,
      face: { style: 'modern', bay: 9, w: 1.6, h: 0.3 },
      faces: { "22": 'blank', "23": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-27,-10,9,25,45] },
      y: 7.6,
      h: 0.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'shed', rise: 4.2, down: 225, over: 0 }
    },
    {
      of: { rect: [18,-13,11,22,45] },
      y: 7.6,
      h: 2.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'shed', rise: 3.4, down: 315, over: 0 }
    },
    {
      of: { rect: [-13,19,9,20,45] },
      y: 7.6,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '9a96a8',
      roof: { type: 'gable', pitch: 26, dir: 135, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: 'd8c6de',
      faces: [[[2,7.6,16],[18,7.6,0],[9,23,7]],[[2,7.6,16],[9,23,7],[-2,7.6,0]],[[18,7.6,0],[-2,7.6,0],[9,23,7]]]
    },
    { t: 'sheet', slot: 'wall', color: '3b3f9a', faces: [[[14.6,0.1,5],[24.8,0.1,-4.8],[20,6.8,-0.4]]] },
    { t: 'rods', color: 'cfc4e6', lines: [[[15.2,0,5.2],[20.4,6.9,0],0.45]] },
    { t: 'wall', path: [[33,-6],[43,-16]], thick: 0.6, h: 2, color: 'b8463a' },
    { t: 'box', at: [-24,0,-37], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-26.45,0,-34.67], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-28.9,0,-32.34], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-31.35,0,-30.009999999999998], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-33.8,0,-27.68], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-36.25,0,-25.35], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-38.7,0,-23.02], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    {
      t: 'box',
      at: [-41.150000000000006,0,-20.689999999999998],
      size: [0.8,5.2,0.8],
      color: 'eee2bc',
      slot: 'trim',
      deg: 43.5
    },
    { t: 'box', at: [-43.6,0,-18.36], size: [0.8,5.2,0.8], color: 'eee2bc', slot: 'trim', deg: 43.5 },
    { t: 'box', at: [-33.8,5.2,-27.7], size: [28,1.9,1], color: 'eee2bc', slot: 'trim', deg: 136.5 },
    {
      t: 'sign',
      at: [-34.18,-28.06],
      deg: 136.5,
      y: 5.55,
      h: 1.2,
      text: 'CHILDREN\'S DISCOVERY MUSEUM',
      color: '5a3f8e',
      w: 26.5,
      weight: 0.17,
      gap: 0.55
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
