// Temple of Amun, Jebel Barkal: The ruined Great Temple of Amun at the foot of Jebel Barkal: a long axis of courts and halls, low broken sandstone walls and pylon stumps, rows of column drums with a few columns still standing higher, and a stone ram at the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_amun_jebel_barkal',
  title: 'Temple of Amun, Jebel Barkal',
  anchor: [31.83081414,18.53505804],
  heading: -45,
  description: 'The ruined Great Temple of Amun at the foot of Jebel Barkal: a long axis of courts and halls, low broken sandstone walls and pylon stumps, rows of column drums with a few columns still standing higher, and a stone ram at the entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28,
    z: -83,
    step: 8,
    nx: 8,
    h: [2,1.6,1.6,1.6,1.6,1.8,2,2,1.1,1.1,1.2,1.2,1.1,1.1,1.2,1.3,0.7,0.8,0.8,0.9,0.8,0.7,0.6,0.6,0.4,0.5,0.6,0.6,0.5,0.4,0.3,0.1,0.2,0.3,0.3,0.3,0.3,0.2,0,-0.2,0,0.1,0.1,0.1,0.1,0,-0.1,-0.3,-0.2,0,0,0,0,-0.1,-0.3,-0.5,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.4,-0.6,-0.3,-0.2,-0.1,-0.1,-0.2,-0.2,-0.4,-0.5,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.5,-0.1,-0.1,0,0,-0.1,-0.2,-0.3,-0.4,0,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,0.2,0.2,0.3,0.2,0.1,0,-0.1,-0.3,0.4,0.4,0.4,0.3,0.2,0.1,0,-0.2,0.6,0.5,0.4,0.4,0.3,0.2,0.1,-0.1,0.7,0.6,0.5,0.4,0.4,0.3,0.2,0.1,0.8,0.7,0.6,0.5,0.4,0.4,0.3,0.2,0.9,0.8,0.7,0.6,0.5,0.4,0.4,0.3,0.9,0.9,0.8,0.7,0.6,0.5,0.4,0.4,1,0.9,0.9,0.8,0.7,0.6,0.5,0.4,1.1,1,0.9,0.9,0.8,0.7,0.6,0.5,1.2,1.1,1,0.9,0.9,0.8,0.7,0.6,1.2,1.2,1.1,1,0.9,0.9,0.8,0.7]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: { wall: 'b8926a', trim: 'c6a478', base: 'a07c58' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [],
  parts: [
    { t: 'wall', path: [[-23,25],[-23,79]], thick: 2, h: [1.6,1.2], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[23,79],[23,25]], thick: 2, h: [1.3,2], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[-23,79],[-4,79]], thick: 3.2, h: [2.6,1.8], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[4,79],[23,79]], thick: 3.2, h: [1.8,2.4], ragged: 0.5, step: 6, color: 'b8926a' },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-18.5,31],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[2.4,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-18.5,37.4],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[1.4,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-18.5,43.8],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[2,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-18.5,50.2],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[1.6,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-18.5,56.6],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[0.8,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-18.5,63],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[1.2,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-18.5,69.4],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[0.7,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [18.5,31],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[1,0.76]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [18.5,37.4],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[3.1,0.76]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [18.5,43.8],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[2.4,0.76]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [18.5,50.2],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[1.4,0.76]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [18.5,56.6],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[2,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [18.5,63],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[1.6,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [18.5,69.4],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[0.8,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-12,73.5],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[3.1,0.76]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-6,73.5],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[0.7,0.76]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [6,73.5],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[0.8,0.76]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [12,73.5],
      layers: [[-0.6,0.944],[0.35,0.944],[0.36,0.8],[2,0.76]],
      color: 'b8926a'
    },
    { t: 'wall', path: [[-22,21],[-3.5,21]], thick: 5.6, h: [4.6,3.4], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[3.5,21],[22,21]], thick: 5.6, h: [3.2,4.4], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[-20,-31],[-20,17]], thick: 2.2, h: [3.2,1.8,2.6], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[20,17],[20,-31]], thick: 2.2, h: [2.2,3], ragged: 0.5, step: 6, color: 'b8926a' },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-15.5,-27],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.2,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-15.5,-21],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.7,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-15.5,-15],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-15.5,-9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[3.1,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-15.5,-3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[2.4,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-15.5,3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.4,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-15.5,9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[2,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-15.5,14],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.6,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-10.5,-27],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.6,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-10.5,-21],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.8,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-10.5,-15],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.2,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-10.5,-9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.7,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-10.5,-3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-10.5,3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[3.1,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-10.5,9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[2.4,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-10.5,14],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.4,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,-27],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.4,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,-21],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[2,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,-15],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.6,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,-9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.8,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,-3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.2,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.7,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [10.5,9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [10.5,14],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[3.1,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [15.5,-27],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[3.1,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [15.5,-21],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[2.4,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [15.5,-15],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.4,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [15.5,-9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[2,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [15.5,-3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.6,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [15.5,3],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.8,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [15.5,9],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[1.2,0.9025]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [15.5,14],
      layers: [[-0.6,1.121],[0.35,1.121],[0.36,0.95],[0.7,0.9025]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.4,-27],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[0.8,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.4,-21],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[1.2,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.4,-9],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[0.7,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.4,3],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[1,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-4.4,14],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[3.1,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.4,-27],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[2,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.4,-21],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[1.6,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.4,-9],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[0.8,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.4,3],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[1.2,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.4,14],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[0.7,1.0924999999999998]],
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 0,
      at: [4.4,-15],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[9.4,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-4.4,-15],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[5.2,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-4.4,-3],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[4.2,1.0924999999999998]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [4.4,9],
      layers: [[-0.6,1.3569999999999998],[0.35,1.3569999999999998],[0.36,1.15],[3.8,1.0924999999999998]],
      color: 'c6a478'
    },
    { t: 'turned', at: [4.4,-15], layers: [[9.4,1.5],[10.2,1.6],[10.4,1.1]], color: 'c6a478' },
    { t: 'wall', path: [[-19,-32.5],[-3,-32.5]], thick: 3, h: [3.6,2.6], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[3,-32.5],[19,-32.5]], thick: 3, h: [2.6,3.2], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[-9,-34],[-9,-66],[-9,-78]], thick: 1.6, h: [2.4,3,1.8], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[9,-78],[9,-50],[9,-34]], thick: 1.6, h: [1.8,2.8,2.2], ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[-9,-50],[-2.4,-50]], thick: 1.6, h: 2.6, ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[2.4,-50],[9,-50]], thick: 1.6, h: 2.2, ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[-9,-66],[-2,-66]], thick: 1.6, h: 2, ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[2,-66],[9,-66]], thick: 1.6, h: 2.4, ragged: 0.5, step: 6, color: 'b8926a' },
    { t: 'wall', path: [[-9,-78],[9,-78]], thick: 2, h: [2.2,3], ragged: 0.5, step: 6, color: 'b8926a' },
    {
      t: 'wall',
      path: [[9,-52],[19,-52],[19,-64],[9,-64]],
      thick: 1.4,
      h: [1.4,1.8,1.2,1.5],
      ragged: 0.5,
      step: 6,
      color: 'b8926a'
    },
    {
      t: 'wall',
      path: [[-9,-56],[-15,-56],[-15,-70],[-9,-70]],
      thick: 1.2,
      h: 1.4,
      ragged: 0.5,
      step: 6,
      color: 'b8926a'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.2,-46],
      layers: [[-0.6,0.885],[0.35,0.885],[0.36,0.75],[1.6,0.7124999999999999]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.2,-41.5],
      layers: [[-0.6,0.885],[0.35,0.885],[0.36,0.75],[0.8,0.7124999999999999]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-4.2,-37],
      layers: [[-0.6,0.885],[0.35,0.885],[0.36,0.75],[1.2,0.7124999999999999]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.2,-46],
      layers: [[-0.6,0.885],[0.35,0.885],[0.36,0.75],[1.4,0.7124999999999999]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.2,-41.5],
      layers: [[-0.6,0.885],[0.35,0.885],[0.36,0.75],[2,0.7124999999999999]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [4.2,-37],
      layers: [[-0.6,0.885],[0.35,0.885],[0.36,0.75],[1.6,0.7124999999999999]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [-3.4,-62],
      layers: [[-0.6,0.708],[0.35,0.708],[0.36,0.6],[1,0.57]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 1,
      at: [-3.4,-54],
      layers: [[-0.6,0.708],[0.35,0.708],[0.36,0.6],[3.1,0.57]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [3.4,-62],
      layers: [[-0.6,0.708],[0.35,0.708],[0.36,0.6],[1.2,0.57]],
      color: 'c6a478'
    },
    {
      t: 'turned',
      n: 7,
      near: 2,
      at: [3.4,-54],
      layers: [[-0.6,0.708],[0.35,0.708],[0.36,0.6],[0.7,0.57]],
      color: 'c6a478'
    },
    {
      t: 'statue',
      kind: 'lion',
      pose: 'lie',
      at: [-7,84],
      h: 1.8,
      color: 'b49a74',
      pedestal: [3.6,0.6],
      stone: 'a07c58'
    },
    { t: 'statue', kind: 'lion', pose: 'lie', at: [7,84], h: 1.8, color: 'b49a74', pedestal: [3.6,0.6], stone: 'a07c58' }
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
