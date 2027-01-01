// Thotlakonda: Buddhist hill monastery near Visakhapatnam: the restored great stupa with a tall brick dome on a round drum, a row of small domed votive stupas, low brick monk cells and a hall of standing stone posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'thotlakonda',
  title: 'Thotlakonda',
  anchor: [83.40920184,17.82864578],
  heading: 0,
  description: 'Buddhist hill monastery near Visakhapatnam: the restored great stupa with a tall brick dome on a round drum, a row of small domed votive stupas, low brick monk cells and a hall of standing stone posts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -27.2,
    z: -20,
    step: 6,
    nx: 12,
    h: [0.4,0.3,0.2,0,-0.2,-0.4,-0.8,-1.1,-1.5,-1.6,-1.7,-1.8,0.8,0.8,0.7,0.5,0.2,-0.1,-0.5,-0.8,-1.1,-1.2,-1.2,-1.2,1,0.9,0.8,0.5,0.2,-0.1,-0.4,-0.6,-0.8,-0.8,-0.8,-0.8,1.3,1,0.8,0.5,0.2,-0.1,-0.3,-0.4,-0.5,-0.5,-0.5,-0.5,1.4,1.1,0.7,0.4,0.2,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,1.1,0.8,0.4,0.2,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,0.8,0.4,0.1,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '9a5b42', trim: '7a4634', base: '8a5642', roof: '9a5b42' },
  mat: { wall: 'brick', base: 'brick', trim: 'stone_sandstone' },
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [0,-8],
      slot: 'base',
      layers: [[-0.5,7.9],[0.35,7.8],[0.45,7.55],[1.9,7.45],[2.05,7.6],[2.2,7.4]]
    },
    {
      t: 'turned',
      at: [0,-8],
      slot: 'wall',
      color: 'a5603f',
      layers: [[2.2,5.3],[3.6,5.2],[5,4.8],[6.3,3.9],[7.3,2.6],[7.85,1.2],[8,0.2]]
    },
    { t: 'boxes', slot: 'trim', at: [[0,7.85,-8,1.3,0.55,1.3,0],[0,8.4,-8,0.8,0.3,0.8,0],[0,8.7,-8,1.15,0.25,1.15,0]] },
    {
      t: 'turned',
      at: [-15,8],
      slot: 'wall',
      color: '8e5440',
      layers: [[-0.3,1.75],[0.9,1.75],[1.6,1.6],[2.1,1.25],[2.4,0.9],[2.45,0.1]]
    },
    {
      t: 'turned',
      at: [-10,8.6],
      slot: 'wall',
      color: '8e5440',
      layers: [[-0.3,1.75],[0.9,1.75],[1.6,1.6],[2.1,1.25],[2.4,0.9],[2.45,0.1]]
    },
    {
      t: 'turned',
      at: [-5,8],
      slot: 'wall',
      color: '8e5440',
      layers: [[-0.3,1.75],[0.9,1.75],[1.6,1.6],[2.1,1.25],[2.4,0.9],[2.45,0.1]]
    },
    { t: 'wall', path: [[11,-16],[30,-16],[30,10],[11,10]], closed: true, h: 1.3, thick: 0.8 },
    { t: 'wall', path: [[11.45,-12.4],[14.6,-12.4]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[26.4,-12.4],[29.55,-12.4]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[11.45,-8.8],[14.6,-8.8]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[26.4,-8.8],[29.55,-8.8]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[11.45,-5.2],[14.6,-5.2]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[26.4,-5.2],[29.55,-5.2]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[11.45,-1.6],[14.6,-1.6]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[26.4,-1.6],[29.55,-1.6]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[11.45,2],[14.6,2]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[26.4,2],[29.55,2]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[11.45,5.6],[14.6,5.6]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[26.4,5.6],[29.55,5.6]], h: 1, thick: 0.45 },
    { t: 'wall', path: [[14.85,-15.55],[14.85,9.55]], h: 0.95, thick: 0.45 },
    { t: 'wall', path: [[26.15,-15.55],[26.15,9.55]], h: 0.95, thick: 0.45 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8a4f42',
      at: [[-23,-0.2,-12,0.45,1.7,0.4,0],[-23,-0.2,-8.6,0.45,1.95,0.4,2],[-23,-0.2,-5.2,0.45,2.2,0.4,4],[-23,-0.2,-1.8,0.45,2.45,0.4,6],[-19.6,-0.2,-12,0.45,2.45,0.4,7],[-19.6,-0.2,-8.6,0.45,1.7,0.4,0],[-19.6,-0.2,-5.2,0.45,1.95,0.4,2],[-19.6,-0.2,-1.8,0.45,2.2,0.4,4],[-16.2,-0.2,-12,0.45,2.2,0.4,5],[-16.2,-0.2,-8.6,0.45,2.45,0.4,7],[-16.2,-0.2,-5.2,0.45,1.7,0.4,0],[-16.2,-0.2,-1.8,0.45,1.95,0.4,2],[-12.8,-0.2,-12,0.45,1.95,0.4,3],[-12.8,-0.2,-8.6,0.45,2.2,0.4,5],[-12.8,-0.2,-5.2,0.45,2.45,0.4,7],[-12.8,-0.2,-1.8,0.45,1.7,0.4,0]]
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
